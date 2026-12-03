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
// Availability is authoritative from Nest; do not infer it from office hours.
export function bookableDays(slots: Slot[], timezone: string, now: number) {
  const dates = new Map<string, Slot[]>();
  for (const slot of slots) {
    if (
      slot.state !== 'AVAILABLE' ||
      !Number.isFinite(Date.parse(slot.startsAt)) ||
      Date.parse(slot.startsAt) <= now
    )
      continue;
    const date = dateInZone(new Date(slot.startsAt), timezone);
    const entries = dates.get(date) || [];
    entries.push(slot);
    dates.set(date, entries);
  }
  for (const entries of dates.values())
    entries.sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  return dates;
}
