import type { PublicMember } from './api/public-members';
import { idPattern, label } from './booking';
import type { Receipt, Target } from '../types/booking';

export function reviewDetailsReady(
  target: Target,
  profiles: Record<string, PublicMember>,
) {
  const doctor = profiles[target.doctorId],
    clinic = profiles[target.clinicId];
  if (
    !doctor ||
    !clinic ||
    doctor._id !== target.doctorId ||
    clinic._id !== target.clinicId ||
    doctor.memberType !== 'DOCTOR' ||
    clinic.memberType !== 'CLINIC' ||
    doctor.memberStatus !== 'ACTIVE' ||
    clinic.memberStatus !== 'ACTIVE' ||
    doctor.doctorClinicStatus !== 'APPROVED' ||
    doctor.clinicId !== clinic._id ||
    !doctor.doctorSpecializations?.includes(target.specialty) ||
    !(doctor.memberFullName?.trim() || doctor.memberNick?.trim()) ||
    !(
      clinic.clinicName?.trim() ||
      clinic.memberFullName?.trim() ||
      clinic.memberNick?.trim()
    ) ||
    !clinic.clinicTimezone ||
    !Number.isFinite(Date.parse(target.startsAt))
  )
    return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: clinic.clinicTimezone }).format();
    return true;
  } catch {
    return false;
  }
}
export function timezoneLabel(zone?: string | null) {
  return zone === 'Asia/Seoul'
    ? 'Korea time (KST, UTC+9)'
    : zone || 'Timezone unavailable (time shown in UTC)';
}
export function receiptHeading(receipt: Receipt) {
  if (receipt.kind === 'APPOINTMENT' && receipt.record.status === 'CONFIRMED')
    return 'Appointment confirmed';
  if (receipt.kind === 'WAITLIST' && receipt.record.status === 'ACTIVE')
    return 'You’re on the waitlist';
  return `Current status: ${label(receipt.record.status)}`;
}
export function receiptLink(receipt: Receipt) {
  const path = receipt.kind === 'APPOINTMENT' ? '/appointments' : '/waitlist';
  const field = receipt.kind === 'APPOINTMENT' ? 'appointmentId' : 'waitlistId';
  return idPattern.test(receipt.record._id)
    ? `${path}?${new URLSearchParams({ [field]: receipt.record._id })}`
    : path;
}
