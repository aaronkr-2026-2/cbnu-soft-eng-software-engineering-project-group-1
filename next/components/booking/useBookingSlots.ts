import { useEffect, useRef, useState } from 'react';
import { availableSlots } from '../../libs/api/booking';
import { dateInZone, sameTarget } from '../../libs/booking';
import { bookingSlotReadKey } from '../../libs/booking-handoff';
import {
  eligibleSlot,
  eligibleSlotDays,
  monthRange,
} from '../../libs/profile-availability';
import type { Slot } from '../../types/booking';
import type { BookingDraft } from './useBookingSelection';

export function useBookingSlots(selection: BookingDraft) {
  const {
    clinicId,
    doctorId,
    specialty,
    date,
    month,
    mode,
    retry,
    clinic,
    linkedTarget,
    linkedKey,
    setSelected,
  } = selection;
  const [now, setNow] = useState(Date.now);
  const zone = clinic?.clinicTimezone || 'UTC';
  const minimum = dateInZone(new Date(now), zone);
  const key = [
    clinicId,
    doctorId,
    specialty,
    month,
    mode,
    retry,
    zone,
    minimum,
    linkedKey,
    selection.reviewRequested,
  ].join(':');
  const requested = !!(
    clinicId &&
    doctorId &&
    specialty &&
    month &&
    clinic?.clinicTimezone
  );
  const [result, setResult] = useState<{
    key: string;
    slots: Slot[];
    error: string;
  }>();
  const applied = useRef(new Set<string>());
  const [, setVersion] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setSelected('');
    if (!requested) return () => controller.abort();
    const range = monthRange(month, minimum);
    if (range.fromDate > range.toDate) {
      setResult({ key, slots: [], error: '' });
      return () => controller.abort();
    }
    void availableSlots(
      { clinicId, doctorId, specialty },
      range.fromDate,
      controller.signal,
      range.toDate,
    )
      .then((slots) => {
        if (!controller.signal.aborted) setResult({ key, slots, error: '' });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setResult({
            key,
            slots: [],
            error: 'We couldn’t load availability. Try again.',
          });
      });
    return () => controller.abort();
  }, [key, requested]);
  const current = requested && result?.key === key ? result : undefined;
  const monthSlots = current?.slots || [];
  const days = eligibleSlotDays(monthSlots, zone, now, mode);
  const availableDates = [...days.keys()]
    .filter((day) => day.startsWith(month) && day >= minimum)
    .sort();
  const slots = availableDates.includes(date) ? days.get(date) || [] : [];
  const slot = slots.find(
    (row) =>
      row.startsAt === selection.selected &&
      sameTarget(row, {
        clinicId,
        doctorId,
        specialty,
        startsAt: selection.selected,
      }),
  );
  const appliedKey = `${linkedKey}:${mode}:${selection.reviewRequested}`;
  useEffect(() => {
    if (
      !linkedTarget ||
      !current ||
      current.error ||
      applied.current.has(appliedKey) ||
      clinicId !== linkedTarget.clinicId ||
      doctorId !== linkedTarget.doctorId ||
      specialty !== linkedTarget.specialty ||
      date !== dateInZone(new Date(linkedTarget.startsAt), zone) ||
      !date.startsWith(month)
    )
      return;
    const match = current.slots.find((row) => sameTarget(row, linkedTarget));
    setSelected(match && eligibleSlot(match, mode, now) ? match.startsAt : '');
    applied.current.add(appliedKey);
    setVersion((value) => value + 1);
  }, [current, appliedKey, date, month, clinicId, doctorId, specialty, zone]);
  return {
    minimum,
    monthSlots,
    slots,
    slot,
    availableDates,
    availabilityLoading: requested && !current,
    loading: selection.loading || (requested && !current ? 'times' : ''),
    error: selection.error || current?.error || '',
    linkedChecked: !!linkedKey && applied.current.has(appliedKey),
    checkedSlotsKey:
      current && !current.error ? bookingSlotReadKey(selection) : '',
  };
}
