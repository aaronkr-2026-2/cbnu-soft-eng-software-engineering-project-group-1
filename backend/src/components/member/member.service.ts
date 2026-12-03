import {
  BadRequestException,
  HttpException,
  ConflictException,
  Injectable,
  ForbiddenException,
  NotFoundException,
  Optional,
  ServiceUnavailableException,
  UnauthorizedException,
  type OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { Model, Types, type PipelineStage, type ClientSession } from 'mongoose';
import {
  DirectoryNameSuggestionsInput,
  DirectorySearchInput,
} from '../../libs/dto/directory/directory.input.js';
import { DirectorySort } from '../../libs/enum/directory.enum.js';
import {
  AuthProvider,
  DoctorClinicStatus,
  MemberStatus,
  MemberType,
} from '../../libs/enum/member.enum.js';
import { Location } from '../../libs/enum/location.enum.js';
import { MEMBER } from '../../schemas/member.model.js';
import {
  MEMBER_SESSION,
  type MemberSessionEntity,
} from '../../schemas/member-session.model.js';
import type {
  MemberAuthResponse,
  MemberUpdateResponse,
  MemberSelfProfile,
  MemberDocument,
  MemberEntity,
  MemberPrincipal,
  MemberProfile,
  GoogleIdentity,
} from '../../libs/types/member.types.js';
import type {
  LoginDto,
  SignupDto,
} from '../../libs/dto/member/member-auth.dto.js';
import { EmailVerificationService } from '../auth/email-verification.service.js';
import { verificationError } from '../auth/email-verification-error.js';
import { hashPassword, verifyPassword } from '../auth/member-password.js';
import { MemberUpdateInput } from '../../libs/dto/member/member-update.input.js';
import { UploadService } from '../upload/upload.service.js';
import { GoogleAuthService } from '../auth/google-auth.service.js';
import {
  isValidUsername,
  normalizeUsername,
  USERNAME_VALIDATION_MESSAGE,
} from './member-username.js';
import { assertUsernameStorage } from './member-username-storage.js';
import {
  UsernameTakenException,
  isUsernameDuplicate,
} from './member-username-error.js';
import type { UsernameAvailability } from '../../libs/dto/member/member-username.dto.js';

import { BookingCoordinationService } from '../booking/booking-coordination.service.js';
import { AccountDeletionCommitmentService } from '../booking/account-deletion-commitment.service.js';
import { AccountDeletionException } from '../booking/account-deletion-error.js';
import { AccountDeletionPageInput } from '../../libs/dto/member/account-deletion.input.js';
import type { AccountDeletionEntry } from '../../libs/dto/member/member.js';
import { AppointmentStatus } from '../../libs/enum/appointment.enum.js';
import { PasswordRecoveryService } from '../auth/password-recovery.service.js';
import { recoveryError } from '../auth/password-recovery-error.js';
import type { RecoveryResetDto } from '../../libs/dto/member/password-recovery.dto.js';
import { length as validLength } from 'class-validator';

const REFRESH_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const tokenHash = (token: string) =>
  createHash('sha256').update(token).digest('hex');

@Injectable()
export class MemberService implements OnModuleInit {
  constructor(
    private readonly jwt: JwtService,
    private readonly googleAuth: GoogleAuthService,
    @Optional()
    @InjectModel(MEMBER)
    private readonly members?: Model<MemberEntity>,
    @Optional()
    @InjectModel(MEMBER_SESSION)
    private readonly sessions?: Model<MemberSessionEntity>,
    @Optional() private readonly uploads?: UploadService,
    @Optional() private readonly emailVerification?: EmailVerificationService,
    @Optional() private readonly coordination?: BookingCoordinationService,
    @Optional()
    private readonly deletionCommitments?: AccountDeletionCommitmentService,
    @Optional() private readonly recovery?: PasswordRecoveryService,
  ) {}

  async onModuleInit() {
    // Real database models must have a completed migration before serving traffic.
    if (this.members?.db?.db) await assertUsernameStorage(this.members.db.db);
  }

  private usernameFields(value: string) {
    const memberNick = typeof value === 'string' ? value.trim() : '';
    if (!isValidUsername(memberNick))
      throw new BadRequestException(USERNAME_VALIDATION_MESSAGE);
    return { memberNick, memberNickNormalized: normalizeUsername(memberNick) };
  }

  private models() {
    if (!this.members || !this.sessions)
      throw new ServiceUnavailableException('Authentication is unavailable');
    return { members: this.members, sessions: this.sessions };
  }

  async usernameAvailability(
    value: string,
    principal?: MemberPrincipal,
  ): Promise<UsernameAvailability> {
    if (principal) await this.myProfile(principal);
    const memberNick = typeof value === 'string' ? value.trim() : '';
    if (!isValidUsername(memberNick))
      return { status: 'INVALID', available: false };
    if (!this.members)
      throw new ServiceUnavailableException(
        'Username availability is unavailable',
      );
    try {
      const row = await this.members
        .findOne({ memberNickNormalized: normalizeUsername(memberNick) })
        .select({ _id: 1 })
        .lean()
        .exec();
      const available =
        !row || (!!principal && String(row._id) === String(principal._id));
      return { status: available ? 'AVAILABLE' : 'TAKEN', available };
    } catch {
      throw new ServiceUnavailableException(
        'Username availability is unavailable',
      );
    }
  }

  async getMember(id: string): Promise<MemberProfile> {
    if (!/^[a-f\d]{24}$/i.test(id))
      throw new BadRequestException('Invalid member ID');
    if (!this.members)
      throw new ServiceUnavailableException('Member lookup is unavailable');

    const member = await this.members
      .findOne({
        _id: new Types.ObjectId(id),
        memberType: {
          $in: [MemberType.USER, MemberType.DOCTOR, MemberType.CLINIC],
        },
        memberStatus: MemberStatus.ACTIVE,
        deletedAt: null,
      })
      .select(this.publicFields)
      .lean()
      .exec();
    if (!member) throw new NotFoundException('Member not found');
    return (await this.hydrateLocations([member]))[0];
  }

  private readonly publicFields = {
    _id: 1,
    memberType: 1,
    memberStatus: 1,
    memberNick: 1,
    memberFullName: 1,
    memberImage: 1,
    memberAddress: 1,
    memberDesc: 1,
    location: 1,
    clinicId: 1,
    clinicName: 1,
    clinicTimezone: 1,
    doctorClinicStatus: 1,
    doctorSpecializations: 1,
    doctorEducation: 1,
    doctorLanguages: 1,
    doctorExperienceYears: 1,
  };

  async listClinics(): Promise<MemberProfile[]> {
    if (!this.members)
      throw new ServiceUnavailableException('Member lookup is unavailable');
    return this.members
      .find({
        memberType: MemberType.CLINIC,
        memberStatus: MemberStatus.ACTIVE,
        deletedAt: null,
      })
      .select(this.publicFields)
      .sort({ clinicName: 1 })
      .limit(100)
      .lean()
      .exec();
  }

  async listPublicClinicDoctors(clinicId: string): Promise<MemberProfile[]> {
    if (!/^[a-f\d]{24}$/i.test(clinicId))
      throw new BadRequestException('Invalid clinic ID');
    if (!this.members)
      throw new ServiceUnavailableException('Member lookup is unavailable');
    const doctors = await this.members
      .find({
        memberType: MemberType.DOCTOR,
        memberStatus: MemberStatus.ACTIVE,
        deletedAt: null,
        clinicId: new Types.ObjectId(clinicId),
        doctorClinicStatus: DoctorClinicStatus.APPROVED,
      })
      .select(this.publicFields)
      .sort({ memberFullName: 1 })
      .limit(100)
      .lean()
      .exec();
    return this.hydrateLocations(doctors);
  }

  async myProfile(principal: MemberPrincipal): Promise<MemberSelfProfile> {
    if (!this.members)
      throw new ServiceUnavailableException('Member lookup is unavailable');
    const member = await this.members
      .findOne({
        _id: principal._id,
        memberStatus: MemberStatus.ACTIVE,
        deletedAt: null,
      })
      .select({
        ...this.publicFields,
        memberEmail: 1,
        memberPhone: 1,
        authProvider: 1,
        authVersion: 1,
      })
      .lean()
      .exec();
    if (!member || (member.authVersion ?? 0) !== (principal.authVersion ?? 0))
      throw new UnauthorizedException('Invalid access token');
    return this.selfProfile(member);
  }

  private async selfProfile(member: MemberEntity): Promise<MemberSelfProfile> {
    const profile = Object.fromEntries(
      (Object.keys(this.publicFields) as (keyof MemberProfile)[]).map((key) => [
        key,
        member[key],
      ]),
    ) as MemberProfile;
    const [hydrated] = await this.hydrateLocations([profile]);
    return {
      ...hydrated,
      memberPhone: member.memberPhone ?? undefined,
      memberEmail: member.memberEmail ?? undefined,
      canChangePassword: member.authProvider === AuthProvider.EMAIL,
    };
  }

  async searchDoctors(input: DirectorySearchInput) {
    return this.directoryPage(
      this.doctorDirectoryPipeline(input),
      'memberFullName',
      input,
    );
  }

  async suggestDoctorNames(input: DirectoryNameSuggestionsInput) {
    return this.directoryNames(
      this.doctorDirectoryPipeline(input),
      'memberFullName',
    );
  }

  private doctorDirectoryPipeline(
    input: Pick<DirectorySearchInput, 'name' | 'city' | 'specialty'>,
  ) {
    if (!this.members)
      throw new ServiceUnavailableException('Member lookup is unavailable');
    const { name, city, specialty } = input;
    const pipeline: PipelineStage[] = [
      {
        $match: {
          memberType: MemberType.DOCTOR,
          memberStatus: MemberStatus.ACTIVE,
          deletedAt: null,
          doctorClinicStatus: DoctorClinicStatus.APPROVED,
          ...(name
            ? {
                memberFullName: this.directoryNameMatch(name),
              }
            : {}),
          ...(specialty ? { doctorSpecializations: specialty } : {}),
        },
      },
      {
        $lookup: {
          from: this.members.collection.name,
          localField: 'clinicId',
          foreignField: '_id',
          pipeline: [
            {
              $match: {
                memberType: MemberType.CLINIC,
                memberStatus: MemberStatus.ACTIVE,
                deletedAt: null,
                ...(city ? { location: city } : {}),
              },
            },
            { $project: { _id: 0, location: 1 } },
          ],
          as: 'directoryClinic',
        },
      },
      { $unwind: '$directoryClinic' },
      // A legacy clinic without a city yields null, never the doctor's stale city.
      { $set: { location: { $ifNull: ['$directoryClinic.location', null] } } },
    ];
    return pipeline;
  }

  async searchClinics(input: DirectorySearchInput) {
    return this.directoryPage(
      this.clinicDirectoryPipeline(input),
      'clinicName',
      input,
    );
  }

  async suggestClinicNames(input: DirectoryNameSuggestionsInput) {
    return this.directoryNames(
      this.clinicDirectoryPipeline(input),
      'clinicName',
    );
  }

  private clinicDirectoryPipeline(
    input: Pick<DirectorySearchInput, 'name' | 'city' | 'specialty'>,
  ) {
    if (!this.members)
      throw new ServiceUnavailableException('Member lookup is unavailable');
    const { name, city, specialty } = input;
    const pipeline: PipelineStage[] = [
      {
        $match: {
          memberType: MemberType.CLINIC,
          memberStatus: MemberStatus.ACTIVE,
          deletedAt: null,
          ...(name ? { clinicName: this.directoryNameMatch(name) } : {}),
          ...(city ? { location: city } : {}),
        },
      },
    ];
    if (specialty) {
      pipeline.push(
        {
          $lookup: {
            from: this.members.collection.name,
            localField: '_id',
            foreignField: 'clinicId',
            pipeline: [
              {
                $match: {
                  memberType: MemberType.DOCTOR,
                  memberStatus: MemberStatus.ACTIVE,
                  deletedAt: null,
                  doctorClinicStatus: DoctorClinicStatus.APPROVED,
                  doctorSpecializations: specialty,
                },
              },
              { $limit: 1 },
              { $project: { _id: 1 } },
            ],
            as: 'directoryDoctor',
          },
        },
        { $match: { 'directoryDoctor.0': { $exists: true } } },
      );
    }
    return pipeline;
  }

  private async directoryNames(
    pipeline: PipelineStage[],
    nameField: 'memberFullName' | 'clinicName',
  ): Promise<string[]> {
    if (!this.members)
      throw new ServiceUnavailableException('Member lookup is unavailable');
    pipeline.push(
      // Choose stable display casing when equivalent names belong to several members.
      { $sort: { _id: 1 } },
      { $group: { _id: '$' + nameField, name: { $first: '$' + nameField } } },
      { $sort: { name: 1 } },
      { $limit: 8 },
      { $project: { _id: 0, name: 1 } },
    );
    const names = await this.members
      .aggregate<{ name: string }>(pipeline)
      .collation({ locale: 'en', strength: 2 })
      .option({ maxTimeMS: 5000 })
      .exec();
    return names.map(({ name }) => name);
  }

  private directoryNameMatch(name: string) {
    return {
      $regex: name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      $options: 'i',
    };
  }

  private async directoryPage(
    pipeline: PipelineStage[],
    nameField: 'memberFullName' | 'clinicName',
    { page, limit, sort }: DirectorySearchInput,
  ) {
    if (!this.members)
      throw new ServiceUnavailableException('Member lookup is unavailable');
    const direction = sort === DirectorySort.NAME_DESC ? -1 : 1;
    pipeline.push({
      $facet: {
        entries: [
          { $sort: { [nameField]: direction, _id: direction } },
          { $skip: (page - 1) * limit },
          { $limit: limit },
          { $project: this.publicFields },
        ],
        count: [{ $count: 'total' }],
      },
    });
    const [result] = await this.members
      .aggregate<{
        entries: MemberProfile[];
        count: { total: number }[];
      }>(pipeline)
      // English ICU secondary strength: case-insensitive, accent-sensitive names.
      .collation({ locale: 'en', strength: 2 })
      .option({ maxTimeMS: 5000 })
      .exec();
    return {
      entries: result?.entries ?? [],
      total: result?.count[0]?.total ?? 0,
      page,
      limit,
    };
  }

  async listDoctors(): Promise<MemberProfile[]> {
    if (!this.members)
      throw new ServiceUnavailableException('Member lookup is unavailable');
    const doctors = await this.members
      .find({
        memberType: MemberType.DOCTOR,
        memberStatus: MemberStatus.ACTIVE,
        deletedAt: null,
        doctorClinicStatus: DoctorClinicStatus.APPROVED,
      })
      .select(this.publicFields)
      .sort({ memberFullName: 1, _id: 1 })
      .limit(100)
      .lean()
      .exec();
    return this.hydrateLocations(doctors);
  }

  async listClinicDoctors(principal: MemberPrincipal) {
    if (principal.memberType !== MemberType.CLINIC)
      throw new ForbiddenException('Only clinics can review affiliations');
    if ((await this.myProfile(principal)).memberType !== MemberType.CLINIC)
      throw new ForbiddenException('Only clinics can review affiliations');
    const doctors = await this.members!.find({
      clinicId: principal._id,
      memberType: MemberType.DOCTOR,
      memberStatus: MemberStatus.ACTIVE,
      deletedAt: null,
    })
      .select(this.publicFields)
      .sort({ memberFullName: 1, _id: 1 })
      .limit(100)
      .lean()
      .exec();
    return this.hydrateLocations(doctors);
  }

  async reviewDoctorAffiliation(
    doctorId: string,
    approve: boolean,
    principal: MemberPrincipal,
  ) {
    if (principal.memberType !== MemberType.CLINIC)
      throw new ForbiddenException('Only clinics can review affiliations');
    if (!/^[a-f\d]{24}$/i.test(doctorId))
      throw new BadRequestException('Invalid doctor ID');
    if (!this.coordination)
      throw new ServiceUnavailableException('Clinic coordination unavailable');
    return this.coordination.run(
      {
        clinicIds: [principal._id],
        doctorIds: [new Types.ObjectId(doctorId)],
        patientIds: [],
        slots: [],
      },
      async (tx) => {
        await this.currentDeletionMember(principal, tx.session);
        const scope = {
          _id: new Types.ObjectId(doctorId),
          clinicId: principal._id,
          memberType: MemberType.DOCTOR,
          memberStatus: MemberStatus.ACTIVE,
          deletedAt: null,
        };
        const doctor = await this.members!.findOne(scope)
          .select({ doctorClinicStatus: 1 })
          .session(tx.session)
          .lean()
          .exec();
        if (!doctor)
          throw new NotFoundException('Doctor application not found');
        const status = approve
          ? DoctorClinicStatus.APPROVED
          : DoctorClinicStatus.REJECTED;
        if (doctor.doctorClinicStatus === status) return status;
        if (doctor.doctorClinicStatus !== DoctorClinicStatus.PENDING)
          throw new ConflictException(
            'Only pending affiliations can be reviewed',
          );
        const result = await this.members!.updateOne(
          { ...scope, doctorClinicStatus: DoctorClinicStatus.PENDING },
          { $set: { doctorClinicStatus: status }, $inc: { __v: 1 } },
          { session: tx.session },
        );
        if (result.modifiedCount !== 1)
          throw new ConflictException(
            'Doctor application changed; refresh before reviewing',
          );
        return status;
      },
    );
  }

  // Clinics own cities. Resolve doctor cities from current affiliations in one query.
  private async hydrateLocations<
    T extends Pick<MemberProfile, 'memberType' | 'clinicId' | 'location'>,
  >(records: T[]): Promise<T[]> {
    const clinicIds = [
      ...new Map(
        records
          .filter(
            (record) =>
              record.memberType === MemberType.DOCTOR && record.clinicId,
          )
          .map((record) => [String(record.clinicId), record.clinicId!]),
      ).values(),
    ];
    const cities = new Map<string, Location | undefined>();
    if (clinicIds.length) {
      if (!this.members)
        throw new ServiceUnavailableException('Member lookup is unavailable');
      const clinics = await this.members
        .find({
          _id: { $in: clinicIds },
          memberType: MemberType.CLINIC,
          memberStatus: MemberStatus.ACTIVE,
          deletedAt: null,
        })
        .select({ _id: 1, location: 1 })
        .lean()
        .exec();
      for (const clinic of clinics)
        cities.set(String(clinic._id), clinic.location ?? undefined);
    }
    return records.map((record) => ({
      ...record,
      location:
        record.memberType === MemberType.DOCTOR
          ? cities.get(String(record.clinicId))
          : record.memberType === MemberType.CLINIC
            ? record.location
            : undefined,
    }));
  }

  async authenticateAccessToken(token: string): Promise<MemberPrincipal> {
    let subject: string;
    let version: number;
    try {
      const claims = await this.jwt.verifyAsync<Record<string, unknown>>(
        token,
        {
          algorithms: ['HS256'],
          issuer: 'medconnect',
          audience: 'medconnect-api',
        },
      );
      if (
        claims.tokenType !== 'access' ||
        typeof claims.sub !== 'string' ||
        !/^[a-f\d]{24}$/i.test(claims.sub) ||
        typeof claims.exp !== 'number' ||
        claims.exp <= Date.now() / 1000
      )
        throw new Error('Invalid claims');
      const tokenVersion =
        claims.authVersion === undefined ? 0 : claims.authVersion;
      if (
        typeof tokenVersion !== 'number' ||
        !Number.isSafeInteger(tokenVersion) ||
        tokenVersion < 0
      )
        throw new Error('Invalid claims');
      version = tokenVersion;
      subject = claims.sub;
    } catch {
      throw new UnauthorizedException('Invalid access token');
    }
    if (!this.members)
      throw new ServiceUnavailableException('Authentication is unavailable');
    const member = await this.members
      .findOne({
        _id: new Types.ObjectId(subject),
        memberStatus: MemberStatus.ACTIVE,
        deletedAt: null,
      })
      .select({ _id: 1, memberType: 1, authVersion: 1 })
      .lean()
      .exec();
    if (!member || (member.authVersion ?? 0) !== version)
      throw new UnauthorizedException('Invalid access token');
    return {
      _id: member._id,
      memberType: member.memberType,
      authVersion: member.authVersion ?? 0,
    };
  }

  private async currentDeletionMember(
    principal: MemberPrincipal,
    session: ClientSession,
  ) {
    const member = await this.models()
      .members.findOne({
        _id: principal._id,
        memberType: principal.memberType,
        memberStatus: MemberStatus.ACTIVE,
        deletedAt: null,
      })
      .select('+authVersion')
      .session(session)
      .read('primary')
      .maxTimeMS(5000)
      .exec();
    if (!member || (member.authVersion ?? 0) !== (principal.authVersion ?? 0))
      throw new UnauthorizedException('Invalid access token');
    return member;
  }

  async accountDeletionReadiness(
    principal: MemberPrincipal,
    input: AccountDeletionPageInput,
  ) {
    if (!this.deletionCommitments)
      throw new AccountDeletionException('ACCOUNT_DELETION_UNAVAILABLE', 503);
    this.deletionCommitments.scope(principal);
    const session = await this.models().members.db.startSession({
      snapshot: true,
    });
    try {
      await this.currentDeletionMember(principal, session);
      const asOf = new Date();
      const state = await this.deletionCommitments.read(
        principal,
        input,
        session,
        asOf,
      );
      const affiliationImpactCount =
        principal.memberType === MemberType.CLINIC
          ? await this.models()
              .members.countDocuments(this.detachmentScope(principal._id))
              .session(session)
              .read('primary')
              .maxTimeMS(5000)
              .exec()
          : 0;
      const ids = [
        ...state.appointments.entries,
        ...state.waitlists.entries,
      ].flatMap((row) => [row.clinicId, row.doctorId]);
      const labels = await this.models()
        .members.find({ _id: { $in: ids } })
        .select({
          clinicName: 1,
          memberFullName: 1,
          memberNick: 1,
          clinicTimezone: 1,
        })
        .session(session)
        .read('primary')
        .maxTimeMS(5000)
        .lean()
        .exec();
      const byId = new Map(labels.map((row) => [String(row._id), row]));
      const entries = (
        rows: typeof state.appointments.entries,
        kind: 'APPOINTMENT' | 'WAITLIST',
      ): AccountDeletionEntry[] =>
        rows.map((row) => {
          let permittedAction = 'NONE';
          let resolutionReason: string | null = null;
          if (
            typeof row.version !== 'string' ||
            !row.version ||
            row.status === AppointmentStatus.PENDING
          )
            resolutionReason = 'LEGACY_RESOLUTION_REQUIRED';
          else if (kind === 'WAITLIST') {
            if (principal.memberType === MemberType.USER)
              permittedAction = 'CANCEL_WAITLIST';
            else resolutionReason = 'CONTACT_PATIENT';
          } else if (row.startsAt <= asOf)
            resolutionReason = 'VISIT_IN_PROGRESS';
          else if (principal.memberType === MemberType.DOCTOR)
            resolutionReason = 'CONTACT_PATIENT_OR_CLINIC';
          else permittedAction = 'CANCEL_BOOKING';
          const clinic = byId.get(String(row.clinicId));
          const doctor = byId.get(String(row.doctorId));
          let clinicTimezone = clinic?.clinicTimezone ?? 'UTC';
          try {
            new Intl.DateTimeFormat('en', { timeZone: clinicTimezone });
          } catch {
            clinicTimezone = 'UTC';
          }
          return {
            id: String(row._id),
            kind,
            status: row.status,
            startsAt: row.startsAt,
            endsAt: row.endsAt,
            clinicId: String(row.clinicId),
            doctorId: String(row.doctorId),
            clinicName: clinic?.clinicName || 'Clinic unavailable',
            doctorName:
              doctor?.memberFullName ||
              doctor?.memberNick ||
              'Doctor unavailable',
            clinicTimezone,
            permittedAction,
            resolutionReason,
          };
        });
      return {
        asOf,
        ready: state.appointmentCount === 0 && state.waitlistCount === 0,
        appointmentCount: state.appointmentCount,
        waitlistCount: state.waitlistCount,
        affiliationImpactCount,
        appointments: {
          ...state.appointments,
          entries: entries(state.appointments.entries, 'APPOINTMENT'),
        },
        waitlists: {
          ...state.waitlists,
          entries: entries(state.waitlists.entries, 'WAITLIST'),
        },
      };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new AccountDeletionException('ACCOUNT_DELETION_UNAVAILABLE', 503);
    } finally {
      await session.endSession();
    }
  }

  private detachmentScope(clinicId: Types.ObjectId) {
    return {
      clinicId,
      memberType: MemberType.DOCTOR,
      memberStatus: { $in: [MemberStatus.ACTIVE, MemberStatus.SUSPENDED] },
      deletedAt: null,
      doctorClinicStatus: {
        $in: [DoctorClinicStatus.PENDING, DoctorClinicStatus.APPROVED],
      },
    };
  }

  private async deleteAccount(
    principal: MemberPrincipal,
  ): Promise<MemberUpdateResponse> {
    if (!this.deletionCommitments || !this.coordination)
      throw new AccountDeletionException('ACCOUNT_DELETION_UNAVAILABLE', 503);
    this.deletionCommitments.scope(principal);
    try {
      return await this.coordination.run(
        {
          clinicIds:
            principal.memberType === MemberType.CLINIC ? [principal._id] : [],
          doctorIds:
            principal.memberType === MemberType.DOCTOR ? [principal._id] : [],
          patientIds:
            principal.memberType === MemberType.USER ? [principal._id] : [],
          slots: [],
        },
        async (tx) => {
          const member = await this.currentDeletionMember(
            principal,
            tx.session,
          );
          const asOf = new Date();
          const state = await this.deletionCommitments!.read(
            principal,
            new AccountDeletionPageInput(),
            tx.session,
            asOf,
          );
          if (state.appointmentCount || state.waitlistCount)
            throw new AccountDeletionException(
              'ACCOUNT_DELETION_BLOCKED',
              409,
              { ...state, asOf },
            );
          const detachSelf =
            member.memberType === MemberType.DOCTOR &&
            [DoctorClinicStatus.PENDING, DoctorClinicStatus.APPROVED].includes(
              member.doctorClinicStatus,
            );
          const changed = await this.models().members.updateOne(
            {
              _id: member._id,
              memberStatus: MemberStatus.ACTIVE,
              deletedAt: null,
              $expr: {
                $eq: [
                  { $ifNull: ['$authVersion', 0] },
                  principal.authVersion ?? 0,
                ],
              },
            },
            {
              $set: {
                memberStatus: MemberStatus.DELETED,
                deletedAt: asOf,
                authVersion: (member.authVersion ?? 0) + 1,
                ...(detachSelf
                  ? { doctorClinicStatus: DoctorClinicStatus.REMOVED }
                  : {}),
              },
              $inc: { __v: 1 },
            },
            { session: tx.session },
          );
          if (changed.modifiedCount !== 1)
            throw new AccountDeletionException('ACCOUNT_DELETION_CHANGED', 409);
          if (member.memberType === MemberType.CLINIC) {
            await this.models().members.updateMany(
              this.detachmentScope(member._id),
              {
                $set: { doctorClinicStatus: DoctorClinicStatus.REMOVED },
                $inc: { __v: 1 },
              },
              { session: tx.session },
            );
          }
          await this.models().sessions.deleteMany(
            { memberId: member._id },
            { session: tx.session },
          );
          return {
            member: null,
            requiresLogin: true,
            imageCleanupPending: false,
          };
        },
      );
    } catch (error) {
      if (
        error instanceof AccountDeletionException ||
        error instanceof UnauthorizedException
      )
        throw error;
      throw new AccountDeletionException('ACCOUNT_DELETION_UNAVAILABLE', 503);
    }
  }

  private async validateProfilePasswordChange(
    member: MemberDocument,
    input: MemberUpdateInput,
  ): Promise<boolean> {
    const changePassword =
      input.currentPassword !== undefined ||
      input.newPassword !== undefined ||
      input.confirmPassword !== undefined;
    if (changePassword) {
      if (
        !input.currentPassword ||
        !input.newPassword ||
        !input.confirmPassword ||
        input.newPassword !== input.confirmPassword
      )
        throw new BadRequestException(
          'Provide the current password and matching new passwords',
        );
      if (member.authProvider !== AuthProvider.EMAIL)
        throw new ForbiddenException(
          'Password changes require an email account',
        );
      if (!(await verifyPassword(input.currentPassword, member.memberPassword)))
        throw new BadRequestException('Current password is incorrect');
    }
    return changePassword;
  }

  private async buildProfileUpdate(
    input: MemberUpdateInput,
    changePassword: boolean,
  ): Promise<Record<string, unknown>> {
    const update: Record<string, unknown> = {};
    for (const field of [
      'memberFullName',
      'memberNick',
      'memberPhone',
      'memberImage',
      'memberAddress',
      'memberDesc',
      'doctorEducation',
      'doctorLanguages',
      'doctorExperienceYears',
      'clinicName',
      'location',
    ] as const) {
      if (input[field] !== undefined) update[field] = input[field];
    }
    if (input.memberNick !== undefined)
      Object.assign(update, this.usernameFields(input.memberNick));
    if (changePassword)
      update.memberPassword = await hashPassword(input.newPassword!);
    if (!Object.keys(update).length)
      throw new BadRequestException('No fields to update');

    return update;
  }

  private saveProfileUpdate(
    members: Model<MemberEntity>,
    member: MemberDocument,
    update: Record<string, unknown>,
    changePassword: boolean,
  ): Promise<MemberDocument | null> {
    // Compare-and-swap prevents concurrent saves/password checks from overwriting newer state.
    const version = member.get('__v') as number | undefined;
    return members
      .findOneAndUpdate(
        {
          _id: member._id,
          memberStatus: MemberStatus.ACTIVE,
          deletedAt: null,
          memberType: member.memberType,
          ...(version === undefined
            ? { __v: { $exists: false } }
            : { __v: version }),
        },
        {
          $set: update,
          $inc: { __v: 1, ...(changePassword ? { authVersion: 1 } : {}) },
        },
        { new: true, runValidators: true, context: 'query' },
      )
      .select('+authVersion')
      .exec();
  }

  async updateMember(
    principal: MemberPrincipal,
    input: MemberUpdateInput,
  ): Promise<MemberUpdateResponse> {
    if (
      input.memberStatus !== undefined ||
      input.deletionAgreement !== undefined
    ) {
      if (
        input.memberStatus !== MemberStatus.DELETED ||
        input.deletionAgreement !== true ||
        Object.entries(input).some(
          ([key, value]) =>
            !['memberStatus', 'deletionAgreement'].includes(key) &&
            value !== undefined,
        )
      )
        throw new AccountDeletionException(
          'ACCOUNT_DELETION_INVALID_INPUT',
          400,
        );
      return this.deleteAccount(principal);
    }
    const { members } = this.models();
    const member = await members
      .findOne({
        _id: principal._id,
        memberStatus: MemberStatus.ACTIVE,
        deletedAt: null,
      })
      .select('+memberPassword +authVersion')
      .exec();
    if (!member || (member.authVersion ?? 0) !== (principal.authVersion ?? 0))
      throw new UnauthorizedException('Invalid access token');
    if (
      member.memberType !== MemberType.CLINIC &&
      (input.clinicName !== undefined || input.location !== undefined)
    )
      throw new BadRequestException('Clinic fields require a clinic account');

    if (
      member.memberType !== MemberType.DOCTOR &&
      (input.doctorEducation !== undefined ||
        input.doctorLanguages !== undefined ||
        input.doctorExperienceYears !== undefined)
    )
      throw new BadRequestException(
        'Doctor background requires a doctor account',
      );

    const changePassword = await this.validateProfilePasswordChange(member, input);
    const update = await this.buildProfileUpdate(input, changePassword);

    const imageChanged =
      input.memberImage !== undefined &&
      input.memberImage !== member.memberImage;
    const target =
      member.memberType === MemberType.CLINIC ? 'clinic' : 'member';
    let releaseImage: (() => Promise<void>) | undefined;
    if (imageChanged) {
      if (!this.uploads)
        throw new ServiceUnavailableException('Image storage is unavailable');
      if (input.memberImage !== '')
        releaseImage = await this.uploads.claimProfileImage(
          input.memberImage!,
          String(member._id),
          target,
        );
    }
    let saved: MemberDocument | null;
    try {
      saved = await this.saveProfileUpdate(members, member, update, changePassword);
    } catch (error) {
      const duplicate =
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000;
      const invalid =
        error instanceof Error && error.name === 'ValidationError';
      // Unknown write outcomes retain the claim; cleanup can reconcile them later.
      if (duplicate || invalid) await releaseImage?.().catch(() => {});
      if (isUsernameDuplicate(error)) throw new UsernameTakenException();
      if (duplicate)
        throw new ConflictException('Profile details are already in use');
      if (invalid) throw new BadRequestException('Invalid member update');
      throw new ServiceUnavailableException('Member update is unavailable');
    }
    if (!saved) {
      await releaseImage?.().catch(() => {});
      throw new ConflictException('Member changed; reload before saving again');
    }
    let imageCleanupPending = false;
    if (imageChanged && member.memberImage) {
      try {
        await this.uploads!.deletePreviousProfileImage(
          member.memberImage,
          String(member._id),
          target,
        );
      } catch {
        imageCleanupPending = true;
      }
    }
    return {
      member: await this.selfProfile(saved),
      requiresLogin: changePassword,
      imageCleanupPending,
    };
  }

  async signup(input: SignupDto): Promise<MemberAuthResponse> {
    const { members } = this.models();
    const memberType = input.memberType ?? MemberType.USER;
    if (
      ![MemberType.USER, MemberType.CLINIC, MemberType.DOCTOR].includes(
        memberType,
      )
    ) {
      throw new BadRequestException('Invalid member type');
    }
    if (input.location !== undefined && memberType !== MemberType.CLINIC)
      throw new BadRequestException(
        'Only clinics can choose a location; doctors inherit their clinic city',
      );
    if (
      memberType === MemberType.CLINIC &&
      !Object.values(Location).includes(input.location as Location)
    )
      throw new BadRequestException('A supported clinic location is required');
    if (
      memberType !== MemberType.CLINIC &&
      (input.clinicName !== undefined || input.clinicTimezone !== undefined)
    ) {
      throw new BadRequestException('Clinic fields require a clinic account');
    }
    if (
      memberType !== MemberType.DOCTOR &&
      (input.clinicId !== undefined ||
        input.doctorSpecializations !== undefined ||
        input.professionalLicenseNumber !== undefined)
    ) {
      throw new BadRequestException('Doctor fields require a doctor account');
    }
    const password = await hashPassword(input.memberPassword);
    const username = this.usernameFields(input.memberNick);
    if (!this.emailVerification)
      throw verificationError(503, 'EMAIL_VERIFICATION_UNAVAILABLE', 30);
    const affiliationClinic =
      memberType === MemberType.DOCTOR
        ? new Types.ObjectId(input.clinicId)
        : undefined;
    if (affiliationClinic) {
      if (!this.coordination)
        throw new ServiceUnavailableException(
          'Clinic coordination unavailable',
        );
      await this.coordination.prepareClinic(affiliationClinic);
    }
    let member: MemberDocument;
    try {
      member = await this.emailVerification.createVerifiedMember(
        input.memberEmail,
        input.emailVerificationToken,
        async (session, verifiedAt) => {
          if (affiliationClinic) {
            await this.coordination!.lockClinic(affiliationClinic, session);
            const clinic = await members
              .exists({
                _id: input.clinicId,
                memberType: MemberType.CLINIC,
                memberStatus: MemberStatus.ACTIVE,
                deletedAt: null,
              })
              .session(session);
            if (!clinic)
              throw new BadRequestException('An active clinic is required');
          }
          const [created] = await members.create(
            [
              {
                memberEmail: input.memberEmail.trim().toLowerCase(),
                memberPassword: password,
                emailVerifiedAt: verifiedAt,
                memberPhone: input.memberPhone,
                ...username,
                memberFullName: input.memberFullName,
                memberType,
                memberStatus: MemberStatus.ACTIVE,
                authProvider: AuthProvider.EMAIL,
                ...(memberType === MemberType.CLINIC
                  ? {
                      clinicName: input.clinicName,
                      location: input.location,
                      clinicTimezone: input.clinicTimezone ?? 'Asia/Seoul',
                    }
                  : {}),
                ...(memberType === MemberType.DOCTOR
                  ? {
                      clinicId: new Types.ObjectId(input.clinicId),
                      doctorSpecializations: input.doctorSpecializations,
                      professionalLicenseNumber:
                        input.professionalLicenseNumber,
                      doctorClinicStatus: DoctorClinicStatus.PENDING,
                    }
                  : {}),
              },
            ],
            { session },
          );
          return created;
        },
      );
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        if (isUsernameDuplicate(error)) throw new UsernameTakenException();
        throw new ConflictException(
          'An account with these details already exists',
        );
      }
      throw error;
    }
    return this.issueTokens(member);
  }

  async resetPassword(input: RecoveryResetDto) {
    if (
      typeof input.newPassword !== 'string' ||
      !validLength(input.newPassword, 8, 100) ||
      input.newPassword !== input.confirmPassword ||
      typeof input.token !== 'string'
    )
      throw recoveryError(400, 'INVALID_REQUEST');
    if (!this.recovery)
      throw recoveryError(503, 'PASSWORD_RECOVERY_UNAVAILABLE');
    const { members, sessions } = this.models();
    return this.recovery.consumeReset(
      input.token,
      () => hashPassword(input.newPassword),
      async (record, encoded, session) => {
        const changed = await members.updateOne(
          {
            _id: record._id,
            memberEmail: record.email,
            authProvider: AuthProvider.EMAIL,
            memberStatus: MemberStatus.ACTIVE,
            deletedAt: null,
            $expr: {
              $eq: [{ $ifNull: ['$authVersion', 0] }, record.authVersion],
            },
          },
          {
            $set: {
              memberPassword: encoded,
              authVersion: record.authVersion + 1,
            },
            $inc: { __v: 1 },
          },
          { session, runValidators: true, context: 'query' },
        );
        if (changed.modifiedCount !== 1) return false;
        await sessions.deleteMany({ memberId: record._id }, { session });
        return true;
      },
    );
  }

  async login(input: LoginDto): Promise<MemberAuthResponse> {
    const { members } = this.models();
    const member = await members
      .findOne({ memberEmail: input.memberEmail.trim().toLowerCase() })
      .select('+memberPassword +authVersion')
      .exec();
    const matches = await verifyPassword(
      input.memberPassword,
      member?.memberPassword,
    );
    if (
      !member ||
      !matches ||
      member.authProvider !== AuthProvider.EMAIL ||
      member.memberStatus !== MemberStatus.ACTIVE ||
      member.deletedAt
    ) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.issueTokens(member);
  }

  async loginWithGoogle(
    idToken: string,
    nonce?: string,
  ): Promise<MemberAuthResponse> {
    const identity = await this.googleAuth.verify(idToken, nonce);
    const { members } = this.models();
    // Schema initialization only; startup verifies the offline-installed indexes.
    await members.init();
    let member = await members
      .findOne({ googleId: identity.sub })
      .select('+authVersion')
      .exec();
    if (!member) member = await this.createGoogleMember(identity, members);
    if (member.memberStatus !== MemberStatus.ACTIVE || member.deletedAt)
      throw new UnauthorizedException('Invalid Google sign-in');
    return this.issueTokens(member);
  }

  private async createGoogleMember(
    identity: GoogleIdentity,
    members: Model<MemberEntity>,
  ): Promise<MemberDocument> {
    // Strip non-printing characters from the provider's display name.
    // oxlint-disable-next-line no-control-regex
    const name = identity.name?.replace(/[\u0000-\u001f\u007f]/g, '').trim();
    for (let attempt = 0; attempt < 10; attempt++) {
      // Provider names are full names only. The unique index resolves collisions.
      const memberNick = `google_user${randomInt(100_000_000).toString().padStart(8, '0')}`;
      try {
        return await members.create({
          googleId: identity.sub,
          authProvider: AuthProvider.GOOGLE,
          memberType: MemberType.USER,
          memberStatus: MemberStatus.ACTIVE,
          ...this.usernameFields(memberNick),
          ...(identity.email ? { memberEmail: identity.email } : {}),
          ...(name ? { memberFullName: name.slice(0, 100) } : {}),
          ...(identity.picture ? { memberImage: identity.picture } : {}),
          // Omit phone/password entirely: sparse unique indexes must not see nulls.
        });
      } catch (error) {
        if (
          typeof error !== 'object' ||
          error === null ||
          !('code' in error) ||
          error.code !== 11000
        )
          throw error;
        const existing = await members
          .findOne({ googleId: identity.sub })
          .select('+authVersion')
          .exec();
        if (existing) return existing;
        // Never automatically link or overwrite another account based on email.
        if (
          identity.email &&
          (await members.exists({ memberEmail: identity.email }))
        )
          throw new ConflictException(
            'An account with these details already exists',
          );
      }
    }
    throw new ConflictException(
      'Unable to assign a unique username; try again',
    );
  }

  private async memberTransaction<T>(
    work: (session: ClientSession) => Promise<T>,
  ): Promise<T> {
    const session = await this.models().members.db.startSession();
    try {
      return await session.withTransaction(() => work(session), {
        readConcern: { level: 'snapshot' },
        writeConcern: { w: 'majority' },
        readPreference: 'primary',
        maxCommitTimeMS: 5000,
        timeoutMS: 10000,
      });
    } finally {
      await session.endSession();
    }
  }

  private async fenceSessionMember(
    memberId: Types.ObjectId,
    authVersion: number,
    session: ClientSession,
  ) {
    const member = await this.models()
      .members.findOneAndUpdate(
        {
          _id: memberId,
          memberStatus: MemberStatus.ACTIVE,
          deletedAt: null,
          // Legacy accounts without authVersion are version zero.
          $expr: { $eq: [{ $ifNull: ['$authVersion', 0] }, authVersion] },
        },
        { $inc: { __v: 1 } },
        { session, returnDocument: 'after' },
      )
      .select('+authVersion')
      .exec();
    return member;
  }

  async refresh(refreshToken: string): Promise<MemberAuthResponse> {
    const { sessions } = this.models();
    const nextToken = randomBytes(32).toString('base64url');
    const member = await this.memberTransaction(async (transaction) => {
      const original = await sessions
        .findOne({
          refreshTokenHash: tokenHash(refreshToken),
          expiresAt: { $gt: new Date() },
        })
        .session(transaction)
        .exec();
      if (!original) throw new UnauthorizedException('Invalid refresh token');
      const current = await this.fenceSessionMember(
        original.memberId,
        original.authVersion ?? 0,
        transaction,
      );
      if (!current) {
        await sessions.deleteOne(
          { _id: original._id },
          { session: transaction },
        );
        return null;
      }
      const rotated = await sessions
        .findOneAndUpdate(
          {
            _id: original._id,
            refreshTokenHash: tokenHash(refreshToken),
            expiresAt: { $gt: new Date() },
          },
          { $set: { refreshTokenHash: tokenHash(nextToken) } },
          { session: transaction, returnDocument: 'after' },
        )
        .exec();
      if (!rotated) throw new UnauthorizedException('Invalid refresh token');
      return current;
    });
    if (!member) throw new UnauthorizedException('Invalid refresh token');
    return this.response(member, nextToken);
  }

  private async issueTokens(
    member: MemberDocument,
  ): Promise<MemberAuthResponse> {
    const { sessions } = this.models();
    const refreshToken = randomBytes(32).toString('base64url');
    const current = await this.memberTransaction(async (transaction) => {
      const current = await this.fenceSessionMember(
        member._id,
        member.authVersion ?? 0,
        transaction,
      );
      if (!current) throw new UnauthorizedException('Invalid session');
      await sessions.create(
        [
          {
            memberId: current._id,
            authVersion: current.authVersion ?? 0,
            refreshTokenHash: tokenHash(refreshToken),
            expiresAt: new Date(Date.now() + REFRESH_LIFETIME_MS),
          },
        ],
        { session: transaction },
      );
      return current;
    });
    return this.response(current, refreshToken);
  }

  private async response(
    member: MemberDocument,
    refreshToken: string,
  ): Promise<MemberAuthResponse> {
    return {
      member: (
        await this.hydrateLocations([
          {
            _id: member._id,
            memberEmail: member.memberEmail,
            memberNick: member.memberNick,
            memberType: member.memberType,
            memberStatus: member.memberStatus,
            memberFullName: member.memberFullName,
            memberImage: member.memberImage,
            location: member.location,
            clinicId: member.clinicId,
            clinicName: member.clinicName,
            clinicTimezone: member.clinicTimezone,
            doctorClinicStatus: member.doctorClinicStatus,
          },
        ])
      )[0],
      accessToken: await this.jwt.signAsync({
        sub: member._id.toString(),
        tokenType: 'access',
        authVersion: member.authVersion ?? 0,
      }),
      refreshToken,
    };
  }
}
