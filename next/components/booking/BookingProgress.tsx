import type { Receipt } from '../../types/booking';

export function bookingOutcomeLabel(receipt?: Receipt, joining = false) {
  if (!receipt) return joining ? 'Waitlist joined' : 'Confirmed';
  if (receipt.kind === 'APPOINTMENT' && receipt.record.status === 'CONFIRMED')
    return 'Confirmed';
  if (receipt.kind === 'WAITLIST' && receipt.record.status === 'ACTIVE')
    return 'Waitlist joined';
  return 'Status checked';
}

export function BookingProgress({
  step,
  outcome = 'Confirmed',
}: {
  step: number;
  outcome?: string;
}) {
  const labels = ['Doctor', 'Date & time', 'Review', outcome];
  return (
    <nav className="booking-progress" aria-label="Booking progress">
      <ol>
        {labels.map((label, index) => (
          <li
            key={index}
            aria-current={index === step ? 'step' : undefined}
            className={index < step ? 'is-complete' : undefined}
          >
            <span className="booking-progress__number" aria-hidden="true">
              {index < step ? '✓' : index + 1}
            </span>
            <span>
              {label}
              {index < step && (
                <span className="booking-progress__accessible">
                  {' '}
                  (complete)
                </span>
              )}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
