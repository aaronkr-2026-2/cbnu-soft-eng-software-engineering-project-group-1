import type { MemberUpdate, SelfProfile } from './api/member';
import { usernameError } from './username';

export const profileFields = [
  ['memberFullName', 'Full name', 100],
  ['memberNick', 'Username', 40],
  ['memberPhone', 'Phone number', 16],
  ['memberAddress', 'Address', 300],
  ['memberDesc', 'About me', 2000],
] as const;
export type ProfileField =
  (typeof profileFields)[number][0] | 'clinicName' | 'location';
export type ProfileDraft = Record<
  | ProfileField
  | 'doctorEducation'
  | 'doctorLanguages'
  | 'doctorExperienceYears'
  | 'currentPassword'
  | 'newPassword'
  | 'confirmPassword',
  string
>;
export function profileDraft(profile: SelfProfile): ProfileDraft {
  return {
    memberFullName: profile.memberFullName || '',
    memberNick: profile.memberNick,
    memberPhone: profile.memberPhone || '',
    memberAddress: profile.memberAddress || '',
    memberDesc: profile.memberDesc || '',
    doctorEducation: profile.doctorEducation || '',
    doctorLanguages: profile.doctorLanguages?.join(', ') || '',
    doctorExperienceYears: profile.doctorExperienceYears?.toString() || '',
    clinicName: profile.clinicName || '',
    location: profile.location || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  };
}
export function prepareProfileUpdate(
  profile: SelfProfile,
  draft: ProfileDraft,
) {
  const input: MemberUpdate = {};
  const errors: Partial<Record<keyof ProfileDraft, string>> = {};
  const fields: ProfileField[] = profileFields.map(([key]) => key);
  if (profile.memberType === 'CLINIC') fields.push('clinicName', 'location');
  for (const key of fields) {
    const value = draft[key].trim();
    if (value !== (profile[key] || '')) input[key] = value;
  }
  const length = (value: string) => Array.from(value).length;
  for (const [key, , max] of profileFields) {
    if (input[key] !== undefined && length(input[key]!) > max)
      errors[key] = `Use up to ${max} characters.`;
  }
  if (input.memberFullName !== undefined && !input.memberFullName)
    errors.memberFullName = 'Enter your full name.';
  if (input.memberNick !== undefined) {
    const invalidUsername = usernameError(input.memberNick);
    if (invalidUsername) errors.memberNick = invalidUsername;
  }
  if (
    input.memberPhone !== undefined &&
    !/^\+[1-9]\d{7,14}$/.test(input.memberPhone)
  )
    errors.memberPhone = 'Include a country code, for example +821012345678.';
  if (
    input.clinicName !== undefined &&
    (!input.clinicName || length(input.clinicName) > 150)
  )
    errors.clinicName = 'Use 1–150 characters.';
  if (input.location === '') errors.location = 'Choose a location.';
  if (profile.memberType === 'DOCTOR') {
    const education = draft.doctorEducation.trim();
    if (education !== (profile.doctorEducation || ''))
      input.doctorEducation = education;
    if (length(education) > 2000)
      errors.doctorEducation = 'Use up to 2000 characters.';
    const languages = draft.doctorLanguages
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);
    if (
      JSON.stringify(languages) !==
      JSON.stringify(profile.doctorLanguages || [])
    )
      input.doctorLanguages = languages;
    if (languages.length > 20 || languages.some((value) => length(value) > 80))
      errors.doctorLanguages =
        'Use up to 20 languages, with up to 80 characters each.';
    if (
      new Set(languages.map((value) => value.toLowerCase())).size !==
      languages.length
    )
      errors.doctorLanguages = 'List each language only once.';
    const experience = draft.doctorExperienceYears.trim();
    if (experience !== (profile.doctorExperienceYears?.toString() || '')) {
      if (experience && (!/^\d+$/.test(experience) || Number(experience) > 80))
        errors.doctorExperienceYears =
          'Enter a whole number from 0 to 80, or leave blank.';
      else input.doctorExperienceYears = experience ? Number(experience) : null;
    }
  }
  if (
    profile.canChangePassword &&
    (draft.currentPassword || draft.newPassword || draft.confirmPassword)
  ) {
    if (!draft.currentPassword || length(draft.currentPassword) > 128)
      errors.currentPassword =
        'Enter your current password (up to 128 characters).';
    if (length(draft.newPassword) < 8 || length(draft.newPassword) > 100)
      errors.newPassword = 'Use 8–100 characters.';
    if (!draft.confirmPassword || draft.newPassword !== draft.confirmPassword)
      errors.confirmPassword = 'Passwords must match.';
    // Passwords are never trimmed or copied from a server response.
    input.currentPassword = draft.currentPassword;
    input.newPassword = draft.newPassword;
    input.confirmPassword = draft.confirmPassword;
  }
  return { input, errors };
}
