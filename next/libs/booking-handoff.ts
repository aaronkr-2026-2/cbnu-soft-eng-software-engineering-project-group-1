// Binds the displayed slots to a completed read for this exact selection/retry.
// A loading boolean alone cannot distinguish a previous response during a render.
export function bookingSlotReadKey(value: {
  clinicId: string;
  doctorId: string;
  specialty: string;
  date: string;
  retry: number;
  month?: string;
  mode?: string;
  clinic?: { clinicTimezone?: string | null };
}) {
  return [
    value.clinicId,
    value.doctorId,
    value.specialty,
    value.date,
    value.retry,
    value.clinic?.clinicTimezone || '',
    value.month || value.date.slice(0, 7),
    value.mode || 'APPOINTMENT',
  ].join(':');
}
