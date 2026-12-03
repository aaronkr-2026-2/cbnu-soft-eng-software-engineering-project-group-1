import { Field, GraphQLISODateTime, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class ClinicStatistics {
  @Field(() => String) fromDate: string;
  @Field(() => String) toDate: string;
  @Field(() => String) clinicTimezone: string;
  @Field(() => GraphQLISODateTime) asOf: Date;
  @Field(() => Int) total: number;
  @Field(() => Int) pending: number;
  @Field(() => Int) confirmed: number;
  @Field(() => Int) upcoming: number;
  @Field(() => Int) inProgress: number;
  @Field(() => Int) awaitingOutcome: number;
  @Field(() => Int) canceled: number;
  @Field(() => Int) completed: number;
  @Field(() => Int) noShow: number;
}
