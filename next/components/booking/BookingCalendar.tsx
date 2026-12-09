import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import {
  calendarDate,
  monthDays,
  shiftMonth,
} from '../../libs/booking-calendar';

// Shared availability-aware date grid. Nest-backed callers supply enabled dates.
export function BookingCalendar({
  value,
  minimum,
  maximum,
  today = minimum,
  disabled,
  onChange,
  month: controlledMonth,
  onMonthChange,
  availableDates = [],
  loading = false,
  unavailableLabel = 'no available appointments',
  helpText = 'Dates without eligible times are disabled.',
}: {
  value: string;
  minimum: string;
  maximum?: string;
  today?: string;
  disabled: boolean;
  onChange: (date: string) => void;
  month?: string;
  onMonthChange?: (month: string) => void;
  availableDates?: readonly string[];
  loading?: boolean;
  unavailableLabel?: string;
  helpText?: string;
}) {
  const [localMonth, setLocalMonth] = useState(
    value.slice(0, 7) || minimum.slice(0, 7),
  );
  const [focused, setFocused] = useState(value);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const heading = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef<1 | -1 | null>(null);
  const headingId = useId(),
    helpId = useId();
  const month = controlledMonth ?? localMonth;
  const enabled =
    !disabled && !loading
      ? [...availableDates]
          .filter((day) =>
            day.startsWith(month) && day >= minimum && (!maximum || day <= maximum),
          )
          .sort()
      : [];
  const tabDate = enabled.includes(focused)
    ? focused
    : enabled.includes(value)
      ? value
      : enabled[0];
  useEffect(() => {
    if (controlledMonth === undefined && value)
      setLocalMonth(value.slice(0, 7));
  }, [value, controlledMonth]);
  useEffect(() => {
    if (loading || pendingFocus.current === null) return;
    const date = pendingFocus.current === 1 ? enabled[0] : enabled.at(-1);
    pendingFocus.current = null;
    if (date) {
      setFocused(date);
      buttons.current.get(date)?.focus();
    } else heading.current?.focus();
  }, [month, loading, enabled.join(',')]);
  if (!month) return <p>Choose a care team to see the calendar.</p>;
  const fullDate = (day: string) =>
    new Intl.DateTimeFormat('en', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(calendarDate(day));
  const monthLabel = new Intl.DateTimeFormat('en', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(calendarDate(`${month}-01`));
  function navigate(direction: 1 | -1, keyboard = false) {
    const next = shiftMonth(`${month}-01`, direction).slice(0, 7);
    if (
      disabled || next < minimum.slice(0, 7) || (maximum && next > maximum.slice(0, 7))
    ) return;
    if (keyboard) pendingFocus.current = direction;
    if (onMonthChange) onMonthChange(next);
    else setLocalMonth(next);
  }
  function keyDown(event: KeyboardEvent<HTMLButtonElement>, day: string) {
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      event.preventDefault();
      navigate(event.key === 'PageUp' ? -1 : 1, true);
      return;
    }
    const index = enabled.indexOf(day);
    let next: string | undefined;
    if (event.key === 'ArrowLeft') next = enabled[index - 1];
    else if (event.key === 'ArrowRight') next = enabled[index + 1];
    else if (event.key === 'Home') next = enabled[0];
    else if (event.key === 'End') next = enabled.at(-1);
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
    } else return;
    event.preventDefault();
    if (next) {
      setFocused(next);
      buttons.current.get(next)?.focus();
    }
  }
  return (
    <section className="care-calendar" aria-label="Choose clinic-local date">
      <div className="care-calendar__heading">
        <button
          type="button"
          aria-label="Previous month"
          disabled={disabled || month <= minimum.slice(0, 7)}
          onClick={() => navigate(-1)}
        >
          ‹
        </button>
        <h3 id={headingId} ref={heading} tabIndex={-1} aria-live="polite">
          {monthLabel}
        </h3>
        <button
          type="button"
          aria-label="Next month"
          disabled={disabled || (!!maximum && month >= maximum.slice(0, 7))}
          onClick={() => navigate(1)}
        >
          ›
        </button>
      </div>
      <table
        role="grid"
        aria-labelledby={headingId}
        aria-describedby={helpId}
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
                  aria-selected={
                    day ? enabled.includes(day) && day === value : undefined
                  }
                >
                  {day && (
                    <button
                      type="button"
                      ref={(element) => {
                        if (element) buttons.current.set(day, element);
                        else buttons.current.delete(day);
                      }}
                      disabled={!enabled.includes(day)}
                      tabIndex={day === tabDate ? 0 : -1}
                      aria-label={`${fullDate(day)}${!loading && !enabled.includes(day) ? `, ${unavailableLabel}` : ''}`}
                      aria-current={day === today ? 'date' : undefined}
                      className={
                        day === value && enabled.includes(day)
                          ? 'is-selected'
                          : undefined
                      }
                      onFocus={() => setFocused(day)}
                      onKeyDown={(event) => keyDown(event, day)}
                      onClick={() => onChange(day)}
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
      <p className="care-meta care-calendar__selection" role="status">
        Selected date:{' '}
        {enabled.includes(value) ? fullDate(value) : 'Choose an available day'}
      </p>
      <p className="care-meta" id={helpId}>
        {helpText} Use arrow keys to move
        between available dates and Enter or Space to select. Page Up and Page
        Down change month.
      </p>
    </section>
  );
}
