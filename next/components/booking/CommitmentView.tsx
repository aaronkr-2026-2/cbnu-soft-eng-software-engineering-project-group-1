import { useState } from 'react';
import type { Commitment, Target } from '../../types/booking';
import type { PublicMember } from '../../libs/api/public-members';
import { memberName } from '../../libs/api/public-members';
import { memberImageUrl } from '../../libs/api/image-url';
import { label, timeLabel } from '../../libs/booking';
import { timezoneLabel } from '../../libs/booking-review';

function DoctorPhoto({ doctor }: { doctor?: PublicMember }) {
  const fallback = '/images/users/defaultUser.svg';
  const image = memberImageUrl(doctor?.memberImage, fallback);
  const [failed, setFailed] = useState('');
  return (
    <img
      className="care-doctor-photo"
      src={failed === image ? fallback : image}
      alt={doctor ? memberName(doctor) : 'Doctor photo unavailable'}
      onError={() => setFailed(image)}
    />
  );
}
export function CommitmentView({
  value,
  profiles,
  zone,
  title,
  detailed = false,
}: {
  value: Target & Partial<Commitment>;
  profiles: Record<string, PublicMember>;
  zone?: string;
  title?: string;
  detailed?: boolean;
}) {
  const clinic = profiles[value.clinicId],
    doctor = profiles[value.doctorId];
  const timezone = clinic?.clinicTimezone || zone;
  const start = Date.parse(value.startsAt);
  const end =
    value.endsAt ||
    (Number.isFinite(start) ? new Date(start + 30 * 60000).toISOString() : '');
  const validTime = Number.isFinite(start) && Number.isFinite(Date.parse(end));
  const minutes = Math.round((Date.parse(end) - start) / 60000);
  return (
    <div className="care-commitment">
      {title && <h3>{title}</h3>}
      {detailed && <DoctorPhoto key={value.doctorId} doctor={doctor} />}
      <strong>
        {doctor
          ? memberName(doctor)
          : detailed
            ? 'Doctor details unavailable'
            : `Doctor ${value.doctorId.slice(-6)}`}
      </strong>
      <p>
        {clinic
          ? memberName(clinic)
          : detailed
            ? 'Clinic details unavailable'
            : `Clinic ${value.clinicId.slice(-6)}`}
      </p>
      {detailed && (
        <p className="care-address">
          {clinic?.memberAddress?.trim() || 'Address not provided'}
        </p>
      )}
      <p>{label(value.specialty || 'Specialty not recorded')}</p>
      {validTime ? (
        <p>
          <time dateTime={value.startsAt}>
            {timeLabel(value.startsAt, timezone || 'UTC')}
          </time>
          {' – '}
          <time dateTime={end}>{timeLabel(end, timezone || 'UTC', false)}</time>
        </p>
      ) : (
        <p>Time details unavailable</p>
      )}
      <p className="care-meta">
        {validTime ? `${minutes}-minute visit · ` : ''}
        {timezoneLabel(timezone)}
      </p>
      {value.status && (
        <span
          className={`care-status care-status--${value.status.toLowerCase()}`}
        >
          {label(value.status)}
        </span>
      )}
    </div>
  );
}
