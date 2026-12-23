import { dateInZone } from './booking';
import { calendarDate, shiftDay, shiftMonth } from './booking-calendar';
import type { ClinicStatisticsInput } from '../types/workspace';

export const statisticsPresets = [
  ['today', 'Today'],
  ['next-week', 'Next 7 days'],
  ['month', 'This month'],
] as const;

export type StatisticsPreset = (typeof statisticsPresets)[number][0];

export function statisticsPeriod(
  preset: StatisticsPreset,
  zone: string,
  now = new Date(),
): ClinicStatisticsInput | undefined {
  if (!zone) return;
  const today = dateInZone(now, zone);
  if (preset === 'today') return { fromDate: today, toDate: today };
  if (preset === 'next-week')
    return { fromDate: today, toDate: shiftDay(today, 6) };
  const first = `${today.slice(0, 7)}-01`;
  return { fromDate: first, toDate: shiftDay(shiftMonth(first, 1), -1) };
}

export function validStatisticsPeriod({
  fromDate,
  toDate,
}: ClinicStatisticsInput) {
  function parse(date: string) {
    if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)) return NaN;
    const utc = calendarDate(date);
    return Number.isFinite(+utc) && utc.toISOString().slice(0, 10) === date
      ? +utc
      : NaN;
  }
  const span = parse(toDate) - parse(fromDate);
  return span >= 0 && span <= 30 * 86_400_000;
}

export function sameStatisticsPeriod(
  a: ClinicStatisticsInput,
  b: ClinicStatisticsInput,
) {
  return a.fromDate === b.fromDate && a.toDate === b.toDate;
}
