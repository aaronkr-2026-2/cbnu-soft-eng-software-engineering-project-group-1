import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Optional,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import type {
  Connection,
  InferSchemaType,
  Model,
  PipelineStage,
} from 'mongoose';
import type { ClinicStatisticsInput } from '../../libs/dto/appointment/clinic-statistics.input.js';
import type { ClinicStatistics } from '../../libs/dto/appointment/clinic-statistics.js';
import { AppointmentStatus } from '../../libs/enum/appointment.enum.js';
import { MemberStatus, MemberType } from '../../libs/enum/member.enum.js';
import type {
  MemberEntity,
  MemberPrincipal,
} from '../../libs/types/member.types.js';
import {
  APPOINTMENT_MODEL_NAME,
  type default as AppointmentSchema,
} from '../../schemas/appointment.model.js';
import { MEMBER } from '../../schemas/member.model.js';
import { appointmentDateRange } from './appointment-slot.js';

const DAY_MS = 86_400_000;
const READ_TIMEOUT_MS = 10_000;
const MAX_COUNT = 2_147_483_647;
const EMPTY_COUNTS = {
  total: 0,
  pending: 0,
  confirmed: 0,
  upcoming: 0,
  inProgress: 0,
  awaitingOutcome: 0,
  canceled: 0,
  completed: 0,
  noShow: 0,
};
type Counts = typeof EMPTY_COUNTS;
type AggregateCounts = Counts & { invalidConfirmed: number };

const statusIs = (status: AppointmentStatus) => ({ $eq: ['$status', status] });
const countWhen = (condition: object) => ({
  $sum: { $cond: [condition, 1, 0] },
});
const dateKey = (date: string) => Number(date.replaceAll('-', ''));

@Injectable()
export class AppointmentStatisticsService {
  constructor(
    @Optional() @InjectConnection() private readonly connection?: Connection,
    @Optional()
    @InjectModel(APPOINTMENT_MODEL_NAME)
    private readonly appointments?: Model<
      InferSchemaType<typeof AppointmentSchema>
    >,
    @Optional()
    @InjectModel(MEMBER)
    private readonly members?: Model<MemberEntity>,
  ) {}

  async statistics(
    { fromDate, toDate }: ClinicStatisticsInput,
    member: MemberPrincipal,
  ): Promise<ClinicStatistics> {
    if (member.memberType !== MemberType.CLINIC)
      throw new ForbiddenException(
        'Statistics are available to clinic accounts',
      );
    const { from, to } = this.range(fromDate, toDate);
    const { connection, appointments, members } = this;
    if (!connection || !appointments || !members)
      throw new ServiceUnavailableException('Statistics unavailable');

    const asOf = new Date(Date.now());
    const signal = AbortSignal.timeout(READ_TIMEOUT_MS);
    try {
      const session = await connection.startSession({ snapshot: true });
      try {
        const options = { session, signal, readPreference: 'primary' as const };
        const current = await members.collection.findOne(
          {
            _id: member._id,
            memberType: MemberType.CLINIC,
            memberStatus: MemberStatus.ACTIVE,
            deletedAt: null,
          },
          { ...options, projection: { authVersion: 1, clinicTimezone: 1 } },
        );
        if (
          !current ||
          (current.authVersion ?? 0) !== (member.authVersion ?? 0)
        )
          throw new UnauthorizedException('Invalid access token');
        const clinicTimezone = current.clinicTimezone;
        if (
          typeof clinicTimezone !== 'string' ||
          !clinicTimezone ||
          /^[+-]/.test(clinicTimezone)
        )
          throw new ServiceUnavailableException('Statistics unavailable');
        // Validate the stored zone before sending it to date operators.
        new Intl.DateTimeFormat('en', { timeZone: clinicTimezone });
        const [result] = await appointments.collection
          .aggregate<AggregateCounts>(
            this.pipeline(
              member._id,
              { from, to, fromDate, toDate },
              clinicTimezone,
              asOf,
            ),
            { ...options, maxTimeMS: READ_TIMEOUT_MS },
          )
          .toArray();
        signal.throwIfAborted();
        return {
          fromDate,
          toDate,
          clinicTimezone,
          asOf,
          ...this.counts(result),
        };
      } finally {
        await session.endSession();
      }
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new ServiceUnavailableException('Statistics unavailable');
    }
  }

  private range(fromDate: string, toDate: string) {
    const supportedDate = /^[1-9]\d{3}-\d{2}-\d{2}$/;
    if (!supportedDate.test(fromDate) || !supportedDate.test(toDate))
      throw new BadRequestException(
        'Choose a valid range of 1 to 31 clinic dates',
      );
    return appointmentDateRange(fromDate, toDate);
  }

  private pipeline(
    clinicId: MemberPrincipal['_id'],
    {
      from,
      to,
      fromDate,
      toDate,
    }: ClinicStatisticsInput & { from: number; to: number },
    timezone: string,
    asOf: Date,
  ): PipelineStage[] {
    const confirmed = statusIs(AppointmentStatus.CONFIRMED);
    const validEnd = {
      $and: [
        { $eq: [{ $type: '$endsAt' }, 'date'] },
        { $gt: ['$endsAt', '$startsAt'] },
      ],
    };
    return [
      // The indexed envelope allows for offsets on either side of UTC midnight.
      {
        $match: {
          clinicId,
          startsAt: {
            $gte: new Date(from - DAY_MS),
            $lt: new Date(to + 2 * DAY_MS),
          },
        },
      },
      {
        $project: {
          startsAt: 1,
          endsAt: 1,
          status: 1,
          local: { $dateToParts: { date: '$startsAt', timezone } },
        },
      },
      // A numeric key preserves ordering even if the envelope crosses year 9999.
      {
        $set: {
          localDate: {
            $add: [
              { $multiply: ['$local.year', 10_000] },
              { $multiply: ['$local.month', 100] },
              '$local.day',
            ],
          },
        },
      },
      {
        $match: {
          localDate: { $gte: dateKey(fromDate), $lte: dateKey(toDate) },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          pending: countWhen(statusIs(AppointmentStatus.PENDING)),
          confirmed: countWhen(confirmed),
          upcoming: countWhen({
            $and: [confirmed, { $gte: ['$startsAt', asOf] }],
          }),
          inProgress: countWhen({
            $and: [
              confirmed,
              { $lt: ['$startsAt', asOf] },
              { $gt: ['$endsAt', asOf] },
            ],
          }),
          awaitingOutcome: countWhen({
            $and: [confirmed, { $lte: ['$endsAt', asOf] }],
          }),
          canceled: countWhen(statusIs(AppointmentStatus.CANCELED)),
          completed: countWhen(statusIs(AppointmentStatus.COMPLETED)),
          noShow: countWhen(statusIs(AppointmentStatus.NO_SHOW)),
          invalidConfirmed: countWhen({
            $and: [confirmed, { $not: [validEnd] }],
          }),
        },
      },
      { $project: { _id: 0 } },
    ];
  }

  private counts(result?: AggregateCounts): Counts {
    if (!result) return EMPTY_COUNTS;
    const { invalidConfirmed, ...counts } = result;
    const {
      total,
      pending,
      confirmed,
      upcoming,
      inProgress,
      awaitingOutcome,
      canceled,
      completed,
      noShow,
    } = counts;
    if (
      invalidConfirmed !== 0 ||
      Object.values(counts).some(
        (count) => !Number.isInteger(count) || count < 0 || count > MAX_COUNT,
      ) ||
      total !== pending + confirmed + canceled + completed + noShow ||
      confirmed !== upcoming + inProgress + awaitingOutcome
    )
      throw new ServiceUnavailableException('Statistics unavailable');
    return counts;
  }
}
