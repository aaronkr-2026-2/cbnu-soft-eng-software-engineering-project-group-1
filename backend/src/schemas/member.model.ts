import { Schema } from 'mongoose';
import {
  AuthProvider,
  DoctorClinicStatus,
  DoctorSpecialization,
  MemberStatus,
  MemberType,
} from '../libs/enum/member.enum.js';
import { Location } from '../libs/enum/location.enum.js';
import { normalizeUsername } from '../components/member/member-username.js';
import { USERNAME_INDEX } from '../components/member/member-username-storage.js';

export const MEMBER = 'Member';

const MemberSchema = new Schema({
  memberType: {
    type: String,
    enum: Object.values(MemberType),
    default: MemberType.USER,
  },

  memberStatus: {
    type: String,
    enum: Object.values(MemberStatus),
    default: MemberStatus.ACTIVE,
  },

  // Increment on password changes to invalidate access and refresh credentials.
  authVersion: { type: Number, default: 0, min: 0, select: false },

  authProvider: {
    type: String,
    enum: Object.values(AuthProvider),
    default: AuthProvider.EMAIL,
  },

  // === Provider IDs (sparse + unique) ===
  telegramId: {
    type: String,
    unique: true,
    sparse: true,
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true,
  },

  emailVerifiedAt: { type: Date, select: false },

  // Common identifiers
  memberEmail: {
    type: String,
    trim: true,
    lowercase: true,
    unique: true,
    sparse: true,
    required: function (this: { authProvider?: AuthProvider }) {
      return this.authProvider === AuthProvider.EMAIL;
    },
  },

  memberPhone: {
    type: String,
    trim: true,
    unique: true,
    sparse: true,
    required: function (this: { authProvider?: AuthProvider }) {
      return this.authProvider !== AuthProvider.GOOGLE;
    },
  },

  memberNick: {
    type: String,
    unique: true,
    sparse: true,
    required: true,
  },

  // Private comparison key; native collection validation prevents stale/missing keys.
  memberNickNormalized: {
    type: String,
    required: true,
    select: false,
    default: function (this: { memberNick?: string }) {
      return typeof this.memberNick === 'string'
        ? normalizeUsername(this.memberNick)
        : undefined;
    },
  },

  memberPassword: {
    type: String,
    select: false,
    required: function (this: { authProvider?: AuthProvider }) {
      return this.authProvider === AuthProvider.EMAIL;
    },
  },

  memberFullName: {
    type: String,
  },

  memberImage: {
    type: String,
    default: '',
  },

  memberAddress: {
    type: String,
  },

  location: {
    type: String,
    enum: Object.values(Location),
    required: function (this: { memberType?: MemberType }) {
      return this.memberType === MemberType.CLINIC;
    },
    validate: {
      validator: function (
        this: { memberType?: MemberType; getFilter?: () => { memberType?: MemberType } },
        value: string | null | undefined,
      ) {
        return value === undefined || (
          (this.memberType ?? this.getFilter?.().memberType) === MemberType.CLINIC &&
          Object.values(Location).includes(value as Location)
        );
      },
      message: 'Location must be a supported city stored on a clinic',
    },
  },

  memberDesc: {
    type: String,
  },

  // Optional, doctor-supplied background. Absent on existing accounts.
  doctorEducation: { type: String, trim: true, maxlength: 2000 },
  doctorLanguages: {
    type: [{ type: String, trim: true, minlength: 1, maxlength: 80 }],
    default: undefined,
    validate: {
      validator: (value: string[] | undefined) =>
        !value ||
        (value.length <= 20 &&
          new Set(value.map((entry) => entry.toLowerCase())).size ===
            value.length),
      message: 'Provide at most 20 distinct languages',
    },
  },
  doctorExperienceYears: {
    type: Number,
    min: 0,
    max: 80,
    validate: {
      validator: (value: number | null | undefined) =>
        value == null || Number.isInteger(value),
      message: 'Experience must be a whole number of years',
    },
  },

  // Clinic data is used only when memberType is CLINIC.
  clinicName: {
    type: String,
    trim: true,
    required: function (this: { memberType?: MemberType }) {
      return this.memberType === MemberType.CLINIC;
    },
  },
  clinicTimezone: {
    type: String,
    trim: true,
    default: 'Asia/Seoul',
    required: function (this: { memberType?: MemberType }) {
      return this.memberType === MemberType.CLINIC;
    },
  },

  // Doctors cannot exist independently: every doctor applies to one clinic.
  clinicId: {
    type: Schema.Types.ObjectId,
    ref: MEMBER,
    required: function (this: { memberType?: MemberType }) {
      return this.memberType === MemberType.DOCTOR;
    },
  },

  doctorClinicStatus: {
    type: String,
    enum: Object.values(DoctorClinicStatus),
    default: function (this: { memberType?: MemberType }) {
      return this.memberType === MemberType.DOCTOR
        ? DoctorClinicStatus.PENDING
        : DoctorClinicStatus.NOT_APPLICABLE;
    },
  },

  doctorSpecializations: {
    type: [String],
    enum: Object.values(DoctorSpecialization),
    required: function (this: { memberType?: MemberType }) {
      return this.memberType === MemberType.DOCTOR;
    },
  },

  professionalLicenseNumber: {
    type: String,
    trim: true,
    unique: true,
    sparse: true,
    required: function (this: { memberType?: MemberType }) {
      return this.memberType === MemberType.DOCTOR;
    },
  },

  deletedAt: {
    type: Date,
  },
},
  { timestamps: true, collection: 'members', autoIndex: false, autoCreate: false },
);

MemberSchema.pre('validate', function () {
  if (this.isNew || this.isModified('memberNick')) {
    if (typeof this.memberNick === 'string') {
      this.memberNick = this.memberNick.trim();
      this.memberNickNormalized = normalizeUsername(this.memberNick);
    }
  }
});

MemberSchema.index(
  { memberNickNormalized: 1 },
  { name: USERNAME_INDEX, unique: true, collation: { locale: 'simple' } },
);

// Used to list a clinic's approved doctors without scanning all members.
MemberSchema.index({ clinicId: 1, doctorClinicStatus: 1 });

export default MemberSchema;
