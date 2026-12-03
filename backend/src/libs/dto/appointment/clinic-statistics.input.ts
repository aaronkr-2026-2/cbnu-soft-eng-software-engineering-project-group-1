import { Field, InputType } from '@nestjs/graphql';
import { Matches } from 'class-validator';

@InputType()
export class ClinicStatisticsInput {
  @Field(() => String)
  @Matches(/^[1-9]\d{3}-\d{2}-\d{2}$/)
  fromDate: string;

  @Field(() => String)
  @Matches(/^[1-9]\d{3}-\d{2}-\d{2}$/)
  toDate: string;
}
