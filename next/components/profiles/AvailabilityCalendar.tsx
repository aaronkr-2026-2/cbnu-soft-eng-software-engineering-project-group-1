import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Alert, Button, MenuItem, TextField } from '@mui/material';
import type { PublicMember } from '../../libs/api/public-members';
import { dateInZone, label, timeLabel } from '../../libs/booking';
import { calendarDate } from '../../libs/booking-calendar';
import { BookingCalendar } from '../booking/BookingCalendar';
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
  const dateLabel = (day: string) =>
    new Intl.DateTimeFormat('en', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(calendarDate(day));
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
      <BookingCalendar
        value={selected}
        minimum={minimum}
        month={month}
        onMonthChange={setMonth}
        availableDates={enabled}
        loading={loading}
        disabled={!!error}
        onChange={(date) => setSelection({ key, date })}
      />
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
