import type { Slot } from '../types/booking';
import { dateInZone } from './booking';
import { monthDays } from './booking-calendar';

export function monthRange(month: string, minimum: string) {
  const days = monthDays(month)
    .flat()
    .filter((day): day is string => !!day);
  return {
    fromDate: days[0] < minimum ? minimum : days[0],
    toDate: days[days.length - 1],
  };
}
export type AvailabilityMode = 'APPOINTMENT' | 'WAITLIST';
export function eligibleSlot(slot: Slot, mode: AvailabilityMode, now: number) {
  const start = Date.parse(slot.startsAt);
  if (!Number.isFinite(start) || start <= now) return false;
  return mode === 'APPOINTMENT'
    ? slot.state === 'AVAILABLE'
    : slot.state === 'OCCUPIED' &&
        slot.canJoinWaitlist === true &&
        start - now >= 48 * 3600000;
}
// Availability and enrollment gates come from Nest; do not infer office hours.
export function eligibleSlotDays(
  slots: Slot[],
  timezone: string,
  now: number,
  mode: AvailabilityMode = 'APPOINTMENT',
) {
  const dates = new Map<string, Slot[]>();
  for (const slot of slots) {
    if (!eligibleSlot(slot, mode, now)) continue;
    const date = dateInZone(new Date(slot.startsAt), timezone);
    const entries = dates.get(date) || [];
    entries.push(slot);
    dates.set(date, entries);
  }
  for (const entries of dates.values())
    entries.sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  return dates;
}
export function bookableDays(slots: Slot[], timezone: string, now: number) {
  return eligibleSlotDays(slots, timezone, now);
}
