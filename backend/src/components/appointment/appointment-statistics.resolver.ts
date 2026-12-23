import { UseGuards } from '@nestjs/common';
import { Args, Context, Query, Resolver } from '@nestjs/graphql';
import { ClinicStatisticsInput } from '../../libs/dto/appointment/clinic-statistics.input.js';
import { ClinicStatistics } from '../../libs/dto/appointment/clinic-statistics.js';
import {
  MemberAccessGuard,
  type AuthenticatedRequest,
} from '../auth/guards/member-access.guard.js';
import { AppointmentStatisticsService } from './appointment-statistics.service.js';

@Resolver()
@UseGuards(MemberAccessGuard)
export class AppointmentStatisticsResolver {
  constructor(private readonly statistics: AppointmentStatisticsService) {}

  @Query(() => ClinicStatistics)
  myClinicStatistics(
    @Args('input') input: ClinicStatisticsInput,
    @Context('req') req: AuthenticatedRequest,
  ): Promise<ClinicStatistics> {
    return this.statistics.statistics(input, req.member);
  }
}
