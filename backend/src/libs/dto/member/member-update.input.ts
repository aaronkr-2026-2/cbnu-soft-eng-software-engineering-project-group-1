import { Field, InputType, Int } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsBoolean,
  IsString,
  Length,
  Matches,
  MaxLength,
  ValidateIf,
  IsArray,
  ArrayMaxSize,
  ArrayUnique,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { MemberStatus } from '../../enum/member.enum.js';
import { Location } from '../../enum/location.enum.js';
import { IsUsername } from '../../../components/member/member-username.js';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;
const passwordFields = (data: MemberUpdateInput) =>
  data.currentPassword !== undefined ||
  data.newPassword !== undefined ||
  data.confirmPassword !== undefined;

@InputType()
export class MemberUpdateInput {
  @Field(() => MemberStatus, { nullable: true })
  @ValidateIf((_data, value) => value !== undefined)
  @IsEnum(MemberStatus)
  memberStatus?: MemberStatus;

  @Field(() => Boolean, { nullable: true })
  @ValidateIf((_data, value) => value !== undefined)
  @IsBoolean()
  deletionAgreement?: boolean;

  @Field(() => String, { nullable: true })
  @ValidateIf((_data, value) => value !== undefined)
  @Transform(trim)
  @IsString()
  @Length(1, 100)
  memberFullName?: string;

  @Field(() => String, {
    nullable: true,
    description:
      'Username: 6–40 English letters, numbers, or _ # $ % ! & ?; display capitalization is preserved.',
  })
  @ValidateIf((_data, value) => value !== undefined)
  @Transform(trim)
  @IsUsername()
  memberNick?: string;

  @Field(() => String, { nullable: true })
  @ValidateIf((_data, value) => value !== undefined)
  @Transform(trim)
  @IsString()
  @Matches(/^\+[1-9]\d{7,14}$/)
  memberPhone?: string;

  @Field(() => String, { nullable: true })
  @ValidateIf((_data, value) => value !== undefined)
  @IsString()
  @MaxLength(250)
  memberImage?: string;

  @Field(() => String, { nullable: true })
  @ValidateIf((_data, value) => value !== undefined)
  @Transform(trim)
  @IsString()
  @MaxLength(300)
  memberAddress?: string;

  @Field(() => String, { nullable: true })
  @ValidateIf((_data, value) => value !== undefined)
  @Transform(trim)
  @IsString()
  @MaxLength(2000)
  memberDesc?: string;

  @Field(() => String, { nullable: true })
  @ValidateIf((_data, value) => value !== undefined)
  @Transform(trim)
  @IsString()
  @MaxLength(2000)
  doctorEducation?: string;

  @Field(() => [String], { nullable: true })
  @ValidateIf((_data, value) => value !== undefined)
  @Transform(({ value }: { value: unknown }) =>
    Array.isArray(value)
      ? value.map((entry: unknown) =>
          typeof entry === 'string' ? entry.trim() : entry,
        )
      : value,
  )
  @IsArray()
  @ArrayMaxSize(20)
  @ArrayUnique((value: unknown) =>
    typeof value === 'string' ? value.toLowerCase() : value,
  )
  @IsString({ each: true })
  @Length(1, 80, { each: true })
  doctorLanguages?: string[];

  @Field(() => Int, { nullable: true })
  @ValidateIf((_data, value) => value !== undefined && value !== null)
  @IsInt()
  @Min(0)
  @Max(80)
  doctorExperienceYears?: number | null;

  @Field(() => String, { nullable: true })
  @ValidateIf((_data, value) => value !== undefined)
  @Transform(trim)
  @IsString()
  @Length(1, 150)
  clinicName?: string;

  @Field(() => Location, { nullable: true })
  @ValidateIf((_data, value) => value !== undefined)
  @IsEnum(Location)
  location?: Location;

  @Field(() => String, { nullable: true })
  @ValidateIf(passwordFields)
  @IsString()
  @Length(1, 128)
  currentPassword?: string;

  @Field(() => String, { nullable: true })
  @ValidateIf(passwordFields)
  @IsString()
  @Length(8, 100)
  newPassword?: string;

  @Field(() => String, { nullable: true })
  @ValidateIf(passwordFields)
  @IsString()
  @Length(8, 100)
  confirmPassword?: string;
}
