import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import { timeLabel } from '../../libs/booking';
import {
  demoCanCancel,
  demoCanRecordOutcome,
  demoDate,
  demoSlotAvailable,
  demoStatistics,
  visibleDemoAppointments,
  type DemoAction,
  type DemoFeedback,
} from '../../libs/demo/appointments';
import {
  demoClinic,
  demoDoctor,
  demoPatient,
  type DemoAppointment,
  type DemoRole,
  type DemoSlot,
} from '../../libs/demo/fixtures';
import type {
  DemoCommand,
  DemoIdentity,
  DemoSession,
} from '../../libs/demo/session';
import { BookingCalendar } from '../booking/BookingCalendar';
import { StatisticsReport } from '../workspace/StatisticsReport';

const statusLabels: Record<DemoAppointment['status'], string> = {
  CONFIRMED: 'Confirmed',
  CANCELED: 'Canceled',
  COMPLETED: 'Completed',
  NO_SHOW: 'No-show',
};

type Review = { action: DemoAction; slot: DemoSlot };
type RequestReview = (review: Review) => void;

function reviewTitle(action: DemoAction) {
  if (action.type === 'book') return 'Confirm booking';
  if (action.type === 'cancel') return 'Cancel appointment';
  return action.outcome === 'COMPLETED' ? 'Mark completed' : 'Mark no-show';
}

export function DemoAppointments({
  session,
  now,
  busy,
  submit,
}: {
  session: DemoSession;
  now: number;
  busy: boolean;
  submit: (command: DemoCommand) => Promise<DemoFeedback | undefined>;
}) {
  const [review, setReview] = useState<
    (Review & { expected: DemoIdentity }) | null
  >(null);
  const [feedback, setFeedback] = useState<DemoFeedback>();
  const [clinicView, setClinicView] = useState<'Calendar' | 'Statistics'>(
    'Calendar',
  );
  const rows = visibleDemoAppointments(session.appointments, session.role);
  const dates = [...new Set(rows.map((visit) => demoDate(visit.startsAt)))];

  function requestReview(next: Review) {
    setFeedback(undefined);
    setReview({
      ...next,
      expected: { id: session.id, generation: session.generation },
    });
  }

  async function confirm() {
    if (!review || busy) return;
    const result = await submit({
      type: 'appointment',
      expected: review.expected,
      role: session.role,
      action: review.action,
    });
    setReview(null);
    setFeedback(result);
  }

  return (
    <>
      {feedback && (
        <p
          className={`demo-feedback demo-feedback--${feedback.kind}`}
          role={feedback.kind === 'error' ? 'alert' : 'status'}
        >
          {feedback.message}
        </p>
      )}
      {session.role === 'Patient' ? (
        <>
          <DemoBooking
            session={session}
            now={now}
            busy={busy}
            review={requestReview}
          />
          <h3>My appointments</h3>
          <DemoVisitList
            rows={[...rows].reverse()}
            role={session.role}
            now={now}
            busy={busy}
            review={requestReview}
          />
        </>
      ) : (
        <>
          {session.role === 'Clinic' && (
            <div
              className="demo-button-group"
              role="group"
              aria-label="Clinic tools"
            >
              {(['Calendar', 'Statistics'] as const).map((view) => (
                <button
                  className="demo-button"
                  type="button"
                  key={view}
                  aria-pressed={clinicView === view}
                  onClick={() => setClinicView(view)}
                >
                  {view}
                </button>
              ))}
            </div>
          )}
          {clinicView === 'Statistics' ? (
            <DemoStatistics rows={rows} dates={dates} now={now} />
          ) : (
            <DemoCalendar
              rows={rows}
              dates={dates}
              role={session.role}
              now={now}
              busy={busy}
              review={requestReview}
            />
          )}
        </>
      )}
      <Dialog
        open={!!review}
        onClose={() => {
          if (!busy) setReview(null);
        }}
        aria-labelledby="demo-appointment-title"
        aria-describedby="demo-appointment-description"
      >
        {review && (
          <>
            <DialogTitle id="demo-appointment-title">
              {reviewTitle(review.action)}?
            </DialogTitle>
            <DialogContent>
              <DialogContentText id="demo-appointment-description">
                {demoPatient.name} with {demoDoctor.name} ·{' '}
                {timeLabel(review.slot.startsAt, demoClinic.timezone)} Korea
                time
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button autoFocus disabled={busy} onClick={() => setReview(null)}>
                Go back
              </Button>
              <Button
                variant="contained"
                disabled={busy}
                onClick={() => void confirm()}
              >
                {reviewTitle(review.action)}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </>
  );
}

function DemoBooking({
  session,
  now,
  busy,
  review,
}: {
  session: DemoSession;
  now: number;
  busy: boolean;
  review: RequestReview;
}) {
  return (
    <section className="demo-tool" aria-labelledby="demo-booking-title">
      <h3 id="demo-booking-title">Book an appointment</h3>
      <p>Choose an open time with {demoDoctor.name}.</p>
      <ul className="demo-records">
        {session.slots.map((slot) => {
          const available = demoSlotAvailable(slot, session.appointments, now);
          const label = timeLabel(slot.startsAt, demoClinic.timezone);
          return (
            <li key={slot.startsAt}>
              <time dateTime={slot.startsAt}>{label}</time>
              {available ? (
                <button
                  className="demo-button"
                  type="button"
                  disabled={busy}
                  aria-label={`Book ${label}`}
                  onClick={() =>
                    review({
                      action: { type: 'book', startsAt: slot.startsAt },
                      slot,
                    })
                  }
                >
                  Book
                </button>
              ) : (
                <span className="demo-status">Unavailable</span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

type VisitListProps = {
  rows: DemoAppointment[];
  role: DemoRole;
  now: number;
  busy: boolean;
  review: RequestReview;
};

function DemoVisitList({ rows, role, now, busy, review }: VisitListProps) {
  if (!rows.length) return <p>No appointments scheduled.</p>;
  return (
    <ul className="demo-records" aria-label="Appointments">
      {rows.map((slot) => {
        const label = timeLabel(slot.startsAt, demoClinic.timezone);
        return (
          <li key={slot.id} data-visit={slot.id}>
            <div>
              <strong>
                {role === 'Patient' ? demoDoctor.name : demoPatient.name}
              </strong>
              <time dateTime={slot.startsAt}>{label}</time>
              <span className="demo-status">{statusLabels[slot.status]}</span>
            </div>
            {demoCanCancel(slot, role, now) && (
              <button
                className="demo-button"
                type="button"
                disabled={busy}
                aria-label={`Cancel appointment on ${label}`}
                onClick={() =>
                  review({
                    action: { type: 'cancel', appointmentId: slot.id },
                    slot,
                  })
                }
              >
                Cancel appointment
              </button>
            )}
            {demoCanRecordOutcome(slot, role, now) && (
              <div
                className="demo-button-group"
                role="group"
                aria-label={`Outcome for ${label}`}
              >
                {(['COMPLETED', 'NO_SHOW'] as const).map((outcome) => {
                  const action: DemoAction = {
                    type: 'record-outcome',
                    appointmentId: slot.id,
                    outcome,
                  };
                  return (
                    <button
                      className="demo-button"
                      type="button"
                      key={outcome}
                      disabled={busy}
                      onClick={() => review({ action, slot })}
                    >
                      {reviewTitle(action)}
                    </button>
                  );
                })}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function DemoCalendar({
  dates,
  ...visits
}: VisitListProps & { dates: string[] }) {
  const first = dates[0] ?? '';
  const last = dates.at(-1) ?? '';
  const [date, setDate] = useState(last);
  const [month, setMonth] = useState(last.slice(0, 7));
  const rows = visits.rows.filter((visit) => demoDate(visit.startsAt) === date);

  function navigate(next: string) {
    setMonth(next);
    setDate(dates.find((day) => day.startsWith(next)) ?? '');
  }

  return (
    <section className="demo-tool" aria-labelledby="demo-calendar-title">
      <h3 id="demo-calendar-title">{visits.role} calendar</h3>
      {first && (
        <BookingCalendar
          value={date}
          month={month}
          minimum={first}
          maximum={last}
          today={demoDate(new Date(visits.now).toISOString())}
          availableDates={dates}
          onChange={setDate}
          onMonthChange={navigate}
          disabled={false}
          unavailableLabel="no demo appointments"
          helpText="Choose a date with demo visits."
        />
      )}
      <DemoVisitList {...visits} rows={rows} />
    </section>
  );
}

function DemoStatistics({
  rows,
  dates,
  now,
}: {
  rows: DemoAppointment[];
  dates: string[];
  now: number;
}) {
  const [date, setDate] = useState('');
  const fromDate = date || dates[0] || demoDate(new Date(now).toISOString());
  const toDate = date || dates.at(-1) || fromDate;
  return (
    <section
      className="clinic-statistics demo-tool"
      aria-labelledby="demo-statistics-title"
    >
      <h3 id="demo-statistics-title">Clinic statistics</h3>
      <label className="demo-report-period">
        Date range
        <select value={date} onChange={(event) => setDate(event.target.value)}>
          <option value="">All demo dates</option>
          {dates.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </select>
      </label>
      <StatisticsReport
        data={demoStatistics(rows, { fromDate, toDate }, now)}
      />
    </section>
  );
}
