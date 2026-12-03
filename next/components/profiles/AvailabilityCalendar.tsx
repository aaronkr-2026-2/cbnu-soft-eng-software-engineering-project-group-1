import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { Alert, Button, MenuItem, TextField } from '@mui/material';
import type { PublicMember } from '../../libs/api/public-members';
import { dateInZone, label, timeLabel } from '../../libs/booking';
import {
  calendarDate,
  monthDays,
  shiftMonth,
} from '../../libs/booking-calendar';
import { bookableDays } from '../../libs/profile-availability';
import { useProfileAvailability } from '../../libs/hooks/useProfileAvailability';
import { slotBookingLink } from '../../libs/notification';

export function AvailabilityCalendar({
  doctor,
  clinic,
}: {
  doctor: PublicMember;
  clinic: PublicMember;
}) {
  if (!clinic.clinicTimezone || !doctor.doctorSpecializations?.length)
    return (
      <section className="profile-panel">
        <h2>Appointment availability</h2>
        <p>Booking availability is not listed for this doctor yet.</p>
      </section>
    );
  return (
    <Calendar
      key={`${clinic._id}:${doctor._id}:${clinic.clinicTimezone}`}
      doctor={doctor}
      clinic={clinic}
      timezone={clinic.clinicTimezone}
    />
  );
}

function Calendar({
  doctor,
  clinic,
  timezone,
}: {
  doctor: PublicMember;
  clinic: PublicMember;
  timezone: string;
}) {
  const [now, setNow] = useState(Date.now);
  const minimum = dateInZone(new Date(now), timezone);
  const [month, setMonth] = useState(() => minimum.slice(0, 7));
  const [specialty, setSpecialty] = useState(doctor.doctorSpecializations![0]);
  const [selection, setSelection] = useState({ key: '', date: '' });
  const [focused, setFocused] = useState('');
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const heading = useId(),
    help = useId();
  const { slots, loading, error, refresh } = useProfileAvailability(
    clinic._id,
    doctor._id,
    specialty,
    month,
    minimum,
  );
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const key = `${month}:${specialty}`;
  const dates = bookableDays(slots, timezone, now);
  const enabled = [...dates.keys()]
    .filter((day) => day.startsWith(month) && day >= minimum)
    .sort();
  const selected =
    selection.key === key &&
    !loading &&
    !error &&
    enabled.includes(selection.date)
      ? selection.date
      : '';
  const tabDate = enabled.includes(focused) ? focused : selected || enabled[0];
  const monthLabel = new Intl.DateTimeFormat('en', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(calendarDate(`${month}-01`));
  const dateLabel = (day: string) =>
    new Intl.DateTimeFormat('en', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(calendarDate(day));
  function keyboard(event: KeyboardEvent<HTMLButtonElement>, day: string) {
    const index = enabled.indexOf(day);
    let next: string | undefined;
    if (event.key === 'ArrowLeft') next = enabled[index - 1];
    else if (event.key === 'ArrowRight') next = enabled[index + 1];
    else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      const target =
        calendarDate(day).getTime() +
        (event.key === 'ArrowUp' ? -7 : 7) * 86400000;
      next =
        event.key === 'ArrowUp'
          ? enabled
              .filter((value) => calendarDate(value).getTime() <= target)
              .at(-1)
          : enabled.find((value) => calendarDate(value).getTime() >= target);
    } else if (event.key === 'Home') next = enabled[0];
    else if (event.key === 'End') next = enabled.at(-1);
    else return;
    event.preventDefault();
    if (next) {
      setFocused(next);
      buttons.current.get(next)?.focus();
    }
  }
  return (
    <section
      className="profile-panel profile-availability"
      aria-label="Doctor appointment availability"
    >
      <h2>Book an appointment</h2>
      <p>
        Times are shown in {timezone}. Choose an available date, then a time.
      </p>
      <TextField
        select
        label="Specialty"
        value={specialty}
        onChange={(event) => {
          setSpecialty(event.target.value);
          setSelection({ key: '', date: '' });
        }}
        fullWidth
      >
        {doctor.doctorSpecializations!.map((value) => (
          <MenuItem key={value} value={value}>
            {label(value)}
          </MenuItem>
        ))}
      </TextField>
      <div className="care-calendar">
        <div className="care-calendar__heading">
          <button
            type="button"
            aria-label="Previous month"
            disabled={month <= minimum.slice(0, 7)}
            onClick={() => setMonth(shiftMonth(`${month}-01`, -1).slice(0, 7))}
          >
            ‹
          </button>
          <h3 id={heading}>{monthLabel}</h3>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => setMonth(shiftMonth(`${month}-01`, 1).slice(0, 7))}
          >
            ›
          </button>
        </div>
        <table
          role="grid"
          aria-labelledby={heading}
          aria-describedby={help}
          aria-busy={loading}
        >
          <thead>
            <tr>
              {[
                'Sunday',
                'Monday',
                'Tuesday',
                'Wednesday',
                'Thursday',
                'Friday',
                'Saturday',
              ].map((day) => (
                <th key={day} scope="col" abbr={day}>
                  {day.slice(0, 2)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {monthDays(month).map((week, row) => (
              <tr key={row}>
                {week.map((day, col) => (
                  <td
                    key={day || `empty-${col}`}
                    aria-selected={day ? selected === day : undefined}
                  >
                    {day && (
                      <button
                        type="button"
                        ref={(element) => {
                          if (element) buttons.current.set(day, element);
                          else buttons.current.delete(day);
                        }}
                        disabled={loading || !!error || !enabled.includes(day)}
                        tabIndex={
                          !loading && !error && day === tabDate ? 0 : -1
                        }
                        aria-label={`${dateLabel(day)}${!loading && !error && !enabled.includes(day) ? ', no available appointments' : ''}`}
                        aria-current={day === minimum ? 'date' : undefined}
                        className={day === selected ? 'is-selected' : undefined}
                        onFocus={() => setFocused(day)}
                        onKeyDown={(event) => keyboard(event, day)}
                        onClick={() => setSelection({ key, date: day })}
                      >
                        {Number(day.slice(-2))}
                      </button>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p id={help} className="care-meta">
        Full, closed and past dates are disabled. Use arrow keys to move between
        available dates and Enter or Space to select.
      </p>
      {loading && <p role="status">Checking available dates…</p>}
      {error && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" onClick={refresh}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      {!loading && !error && (
        <>
          {!enabled.length ? (
            <p role="status">
              No available appointments this month. Try another month or
              specialty.
            </p>
          ) : !selected ? (
            <p role="status">
              Select an available date to see appointment times.
            </p>
          ) : (
            <div className="profile-slots" aria-live="polite">
              <h3>{dateLabel(selected)}</h3>
              <div className="profile-slots__grid">
                {dates.get(selected)?.map((slot) => (
                  <Button
                    key={slot.startsAt}
                    component={Link}
                    href={slotBookingLink(slot, { review: true })}
                    variant="outlined"
                    aria-label={`Book ${timeLabel(slot.startsAt, timezone)}`}
                  >
                    {timeLabel(slot.startsAt, timezone, false)}
                  </Button>
                ))}
              </div>
            </div>
          )}
          <Button onClick={refresh}>Refresh availability</Button>
          <p className="care-meta">
            Choosing a time takes you to review your booking. Availability is
            checked again when you confirm.
          </p>
        </>
      )}
    </section>
  );
}
