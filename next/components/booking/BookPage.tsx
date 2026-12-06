import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { Alert, Button } from '@mui/material';
import type { Action, Receipt } from '../../types/booking';
import { CareLayout } from './CareLayout';
import { PatientGate } from './PatientGate';
import { ActionDialog } from './ActionDialog';
import { useBookingSelection } from './useBookingSelection';
import { useBookingSlots } from './useBookingSlots';
import { useReplacementSource } from './useReplacementSource';
import { useBookingHandoff } from './useBookingHandoff';
import { BookingProgress, bookingOutcomeLabel } from './BookingProgress';
import { bookingSlotReadKey } from '../../libs/booking-handoff';
import {
  CareTeamSelection,
  AppointmentTimeSelection,
  VisitSummary,
  ReplacementSource,
} from './BookingFormViews';
export function BookPage() {
  return (
    <CareLayout
      title="Find your next visit."
      intro="Choose your care team and a time. Every appointment lasts 30 minutes."
    >
      <PatientGate>
        <BookingForm />
      </PatientGate>
    </CareLayout>
  );
}
function BookingForm() {
  const router = useRouter();
  const draft = useBookingSelection(router);
  const selection = { ...draft, ...useBookingSlots(draft) };
  const source = useReplacementSource(router, selection.retry);
  const {
    slot,
    doctorId,
    clinicId,
    specialty,
    clinic,
    linkedTarget,
    linkedChecked,
    error,
    setRetry,
    setDirectoryRetry,
  } = selection;
  const { original, setOriginal, setSourceError, sourceLoading, replacing } =
    source;
  const [action, setAction] = useState<Action>();
  const [open, setOpen] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [receipt, setReceipt] = useState<Receipt>();
  const timeHeading = useRef<HTMLHeadingElement>(null);
  const [focusTime, setFocusTime] = useState(false);
  useEffect(() => {
    if (!focusTime || open || selection.loading === 'times') return;
    const frame = requestAnimationFrame(() => {
      timeHeading.current?.focus({ preventScroll: true });
      timeHeading.current?.scrollIntoView({ block: 'start' });
      setFocusTime(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [focusTime, open, selection.loading]);
  function changeTime(current: Action) {
    handoff.dismiss();
    if (current.original) {
      setOriginal(current.original);
      void router.replace(
        {
          pathname: '/book',
          query: {
            ...router.query,
            replaceId: current.original.id,
            replaceKind: current.original.kind,
          },
        },
        undefined,
        { shallow: true, scroll: false },
      );
    }
    setOpen(false);
    setAction(undefined);
    setReceipt(undefined);
    selection.setSelected('');
    setRetry((value) => value + 1);
    setFocusTime(true);
  }
  const handoff = useBookingHandoff({
    selection,
    blocked:
      open ||
      !!action ||
      uncertain ||
      sourceLoading ||
      'replaceId' in router.query ||
      'replaceKind' in router.query,
    onReview: review,
  });
  const progress = (
    <BookingProgress
      step={
        receipt
          ? 3
          : open || uncertain
            ? 2
            : selection.doctor && clinic && specialty
              ? 1
              : 0
      }
      outcome={bookingOutcomeLabel(
        receipt,
        action?.kind === 'WAITLIST' || selection.mode === 'WAITLIST',
      )}
    />
  );
  function editSelection() {
    handoff.dismiss();
    setReceipt(undefined);
  }
  function keepOriginal() {
    void router.replace('/book', undefined, { shallow: true });
    setOriginal(undefined);
    setSourceError('');
  }
  function review() {
    if (
      !slot ||
      uncertain ||
      selection.loading ||
      sourceLoading ||
      (replacing && !original) ||
      selection.checkedSlotsKey !== bookingSlotReadKey(selection) ||
      (slot.state !== 'AVAILABLE' && !slot.canJoinWaitlist)
    )
      return;
    handoff.dismiss();
    setReceipt(undefined);
    setAction({
      operation: original ? 'REPLACE' : 'CREATE',
      kind: slot.state === 'AVAILABLE' ? 'APPOINTMENT' : 'WAITLIST',
      target: { doctorId, clinicId, specialty, startsAt: slot.startsAt },
      original,
    });
    setOpen(true);
  }
  function complete(result: Receipt) {
    setReceipt(result);
    setUncertain(false);
    setRetry((value) => value + 1);
    if (replacing) keepOriginal();
  }
  return (
    <>
      {progress}
      {handoff.message && (
        <Alert severity="info" role="status">
          {handoff.message}
        </Alert>
      )}
      {linkedTarget && !selection.reviewRequested && (
        <Alert severity="info">
          This link refers to one exact doctor, specialty and time.{' '}
          {linkedChecked
            ? 'The time has been checked; only currently eligible options can be selected.'
            : 'Choose the linked care team to check its current time.'}{' '}
          An alert does not reserve a slot.
        </Alert>
      )}
      {replacing && (
        <ReplacementSource
          source={source}
          selection={selection}
          uncertain={uncertain}
          keepOriginal={keepOriginal}
        />
      )}
      {error && (
        <Alert
          severity="warning"
          action={
            <Button
              onClick={() => {
                setDirectoryRetry((value) => value + 1);
                setRetry((value) => value + 1);
              }}
            >
              Try again
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      {uncertain && (
        <Alert severity="warning">
          A previous request has an uncertain result. Check it before making
          another request.{' '}
          <Button onClick={() => setOpen(true)}>Check previous request</Button>
        </Alert>
      )}
      <div className="care-book-grid">
        <div>
          <CareTeamSelection
            selection={selection}
            uncertain={uncertain}
            onEdit={editSelection}
          />
          <AppointmentTimeSelection
            headingRef={timeHeading}
            selection={selection}
            uncertain={uncertain}
            onEdit={editSelection}
          />
        </div>
        <VisitSummary
          selection={selection}
          uncertain={uncertain}
          sourceLoading={sourceLoading}
          replacing={replacing}
          original={original}
          review={review}
        />
      </div>
      {action && (
        <ActionDialog
          action={action}
          open={open}
          progress={progress}
          onChangeTime={changeTime}
          onUnavailable={() => {
            selection.setSelected('');
            setRetry((value) => value + 1);
          }}
          zone={clinic?.clinicTimezone || undefined}
          onUncertain={() => setUncertain(true)}
          onComplete={complete}
          onClose={(pending) => {
            handoff.dismiss();
            setOpen(false);
            if (!pending) {
              setAction(undefined);
              setRetry((value) => value + 1);
            }
          }}
        />
      )}
    </>
  );
}
