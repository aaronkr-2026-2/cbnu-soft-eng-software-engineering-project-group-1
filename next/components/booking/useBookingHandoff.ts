import { useEffect, useRef, useState } from 'react';
import { sameTarget } from '../../libs/booking';
import { bookingSlotReadKey } from '../../libs/booking-handoff';
import type { BookingSelection } from './useBookingSelection';

// Only opens a read/review. The final mutation remains an explicit patient action.
export function useBookingHandoff({
  selection,
  blocked,
  onReview,
}: {
  selection: BookingSelection;
  blocked: boolean;
  onReview: () => void;
}) {
  const {
    reviewRequested,
    mode,
    linkedTarget,
    linkedKey,
    clinic,
    doctor,
    slot,
    loading,
    error,
    linkedChecked,
    checkedSlotsKey,
    doctorsLoadedFor,
  } = selection;
  const handled = useRef(new Set<string>());
  const [, setVersion] = useState(0);
  const key = linkedKey || 'invalid';
  let message = '';
  let ready = false;
  if (
    reviewRequested &&
    mode === 'APPOINTMENT' &&
    !handled.current.has(key) &&
    !blocked
  ) {
    if (!linkedTarget)
      message =
        'This appointment link is invalid. Choose a doctor, date and time to continue.';
    else if (Date.parse(linkedTarget.startsAt) <= Date.now())
      message =
        'This appointment time has passed. Choose another date and time.';
    else if (error)
      message =
        'We couldn’t verify your selected appointment. Retry the check or choose another time.';
    else if (
      doctorsLoadedFor === linkedTarget.clinicId &&
      (!doctor ||
        !doctor.doctorSpecializations?.includes(linkedTarget.specialty))
    )
      message =
        'The linked doctor or specialty is unavailable. Choose a care team and time to continue.';
    else if (
      !loading &&
      linkedChecked &&
      checkedSlotsKey === bookingSlotReadKey(selection)
    ) {
      ready =
        !!clinic &&
        !!doctor &&
        !!slot &&
        slot.state === 'AVAILABLE' &&
        sameTarget(slot, linkedTarget) &&
        Date.parse(slot.startsAt) > Date.now();
      if (!ready)
        message = 'This time is no longer available. Choose another time.';
    } else
      message = 'Checking your selected appointment before opening review…';
  }
  useEffect(() => {
    if (!ready || handled.current.has(key)) return;
    handled.current.add(key);
    onReview();
  }, [ready, key, onReview]);
  function dismiss() {
    if (handled.current.has(key)) return;
    handled.current.add(key);
    setVersion((value) => value + 1);
  }
  return { message, dismiss };
}
