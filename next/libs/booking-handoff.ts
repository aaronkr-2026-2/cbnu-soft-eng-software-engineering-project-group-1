// Binds the displayed slots to a completed read for this exact selection/retry.
// A loading boolean alone cannot distinguish a previous response during a render.
export function bookingSlotReadKey(value: {
  clinicId: string;
  doctorId: string;
  specialty: string;
  date: string;
  retry: number;
  clinic?: { clinicTimezone?: string | null };
}) {
  return [
    value.clinicId,
    value.doctorId,
    value.specialty,
    value.date,
    value.retry,
    value.clinic?.clinicTimezone || '',
  ].join(':');
}
