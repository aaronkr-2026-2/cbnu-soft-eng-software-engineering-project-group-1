import { useEffect, useState } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Button, Rating } from '@mui/material';
import { publicMember } from '../../libs/api/booking';
import {
  fetchMembers,
  memberName,
  type PublicMember,
} from '../../libs/api/public-members';
import { memberImageUrl } from '../../libs/api/image-url';
import { DoctorCard } from '../doctors/DoctorCard';
import { SiteHeader } from '../layout/SiteHeader';
import { SiteFooter } from '../layout/SiteFooter';
import { AvailabilityCalendar } from './AvailabilityCalendar';

type Kind = 'doctors' | 'clinics';
type Result = {
  key: string;
  member?: PublicMember;
  clinic?: PublicMember;
  doctors?: PublicMember[];
  error?: string;
  relatedError?: string;
  missing?: boolean;
};
const validId = (id: unknown): id is string =>
  typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);
const visible = (member: PublicMember | null | undefined, kind: Kind) =>
  !!member &&
  member.memberType === (kind === 'doctors' ? 'DOCTOR' : 'CLINIC') &&
  member.memberStatus === 'ACTIVE' &&
  (kind !== 'doctors' || member.doctorClinicStatus === 'APPROVED');

function ProfileImage({ member, kind }: { member: PublicMember; kind: Kind }) {
  const fallback =
    kind === 'doctors'
      ? '/images/users/defaultUser.svg'
      : '/images/clinics/defaultClinic.png';
  const image = memberImageUrl(member.memberImage, fallback);
  const [failed, setFailed] = useState('');
  return (
    <img
      className="member-profile__image"
      src={image === failed ? fallback : image}
      alt={memberName(member)}
      onError={() => setFailed(image)}
    />
  );
}

export function ClinicAvailability({
  clinic,
  doctors,
}: {
  clinic: PublicMember;
  doctors: PublicMember[];
}) {
  const [doctorId, setDoctorId] = useState(doctors[0]?._id || '');
  const selected =
    doctors.find((doctor) => doctor._id === doctorId) || doctors[0];
  if (!selected) return null;
  return (
    <section
      className="member-profile__clinic-availability"
      aria-labelledby="clinic-availability-title"
    >
      <h2 id="clinic-availability-title">Check appointment availability</h2>
      <label htmlFor="clinic-availability-doctor">Choose a doctor</label>
      <select
        id="clinic-availability-doctor"
        value={selected._id}
        onChange={(event) => setDoctorId(event.target.value)}
      >
        {doctors.map((doctor) => (
          <option key={doctor._id} value={doctor._id}>
            {memberName(doctor)}
          </option>
        ))}
      </select>
      <AvailabilityCalendar
        key={selected._id}
        doctor={selected}
        clinic={clinic}
      />
    </section>
  );
}

export function MemberProfilePage({ kind }: { kind: Kind }) {
  const router = useRouter();
  const id = router.isReady ? router.query.id : undefined;
  const key = `${kind}:${typeof id === 'string' ? id : ''}`;
  const [result, setResult] = useState<Result>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!router.isReady) return;
    if (!validId(id)) {
      setResult({ key, missing: true });
      return;
    }
    const controller = new AbortController();
    setResult(undefined);
    (async () => {
      try {
        const member = await publicMember(id, controller.signal);
        if (
          !visible(member, kind) ||
          member._id.toLowerCase() !== id.toLowerCase()
        ) {
          if (!controller.signal.aborted) setResult({ key, missing: true });
          return;
        }
        let clinic: PublicMember | undefined;
        let doctors: PublicMember[] | undefined;
        let relatedError: string | undefined;
        try {
          if (kind === 'clinics') {
            doctors = (
              await fetchMembers(member._id, controller.signal)
            ).filter((doctor) => visible(doctor, 'doctors'));
          } else if (validId(member.clinicId)) {
            const candidate = await publicMember(
              member.clinicId,
              controller.signal,
            );
            if (visible(candidate, 'clinics')) clinic = candidate;
          }
        } catch {
          relatedError =
            kind === 'clinics'
              ? 'We couldn’t load the clinic team.'
              : 'We couldn’t load the affiliated clinic and availability.';
        }
        if (!controller.signal.aborted)
          setResult({ key, member, clinic, doctors, relatedError });
      } catch {
        if (!controller.signal.aborted)
          setResult({
            key,
            error: 'We couldn’t load this profile. Please try again.',
          });
      }
    })();
    return () => controller.abort();
  }, [router.isReady, id, key, kind, attempt]);
  const current = result?.key === key ? result : undefined;
  const member = current?.member;
  const title = kind === 'doctors' ? 'Doctor' : 'Clinic';
  return (
    <div className="landing site-shell member-profile">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Head>
        <title>
          {member
            ? `${memberName(member)} | MedConnect`
            : `${title} profile | MedConnect`}
        </title>
        <meta
          name="description"
          content={`Explore ${title.toLowerCase()} profiles and care on MedConnect.`}
        />
      </Head>
      <SiteHeader />
      <main id="main" className="container member-profile__main">
        <Link href={`/${kind}`} className="member-profile__back">
          ← Back to {kind}
        </Link>
        {!current && (
          <p role="status">Loading {title.toLowerCase()} profile…</p>
        )}
        {current?.missing && (
          <div>
            <h1>{title} not found</h1>
            <p>This profile is unavailable.</p>
          </div>
        )}
        {current?.error && (
          <div role="alert">
            <h1>Profile unavailable</h1>
            <p>{current.error}</p>
            <Button variant="outlined" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </Button>
          </div>
        )}
        {member && (
          <>
            <section
              className="member-profile__hero"
              aria-labelledby="profile-name"
            >
              <ProfileImage key={member._id} member={member} kind={kind} />
              <div>
                <span className="eyebrow">{title.toUpperCase()}</span>
                <h1 id="profile-name">{memberName(member)}</h1>
                <div
                  className="member-profile__rating"
                  aria-label="No patient ratings yet; five-star rating scale"
                >
                  <span aria-hidden="true">
                    <Rating value={null} readOnly size="small" />
                  </span>
                  <span aria-hidden="true">No patient ratings yet</span>
                </div>
                {kind === 'doctors' ? (
                  <>
                    <p>
                      {member.doctorSpecializations?.length
                        ? member.doctorSpecializations
                            .map((s) => s.toLowerCase().replaceAll('_', ' '))
                            .join(' · ')
                        : 'Specialization not listed'}
                    </p>
                    {current.clinic && (
                      <p>
                        Works at{' '}
                        <Link
                          href={`/clinics/${encodeURIComponent(current.clinic._id)}`}
                        >
                          {memberName(current.clinic)}
                        </Link>
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <p>
                      {member.memberAddress?.trim() || 'Address not provided'}
                    </p>
                    <p>
                      Clinic timezone: {member.clinicTimezone || 'Not provided'}
                    </p>
                  </>
                )}
                {member.memberDesc && <p>{member.memberDesc}</p>}
              </div>
            </section>
            {current.relatedError && (
              <div role="alert">
                <p>{current.relatedError}</p>
                <Button
                  variant="outlined"
                  onClick={() => setAttempt((n) => n + 1)}
                >
                  Retry
                </Button>
              </div>
            )}
            {kind === 'doctors' ? (
              <>
                <section
                  className="member-profile__details"
                  aria-labelledby="about-title"
                >
                  <h2 id="about-title">About</h2>
                  <dl>
                    <div>
                      <dt>Education</dt>
                      <dd className="member-profile__education">
                        {member.doctorEducation?.trim() || 'Not provided'}
                      </dd>
                    </div>
                    <div>
                      <dt>Experience</dt>
                      <dd>
                        {member.doctorExperienceYears != null
                          ? `${member.doctorExperienceYears} ${member.doctorExperienceYears === 1 ? 'year' : 'years'}`
                          : 'Not provided'}
                      </dd>
                    </div>
                    <div>
                      <dt>Languages</dt>
                      <dd>
                        {member.doctorLanguages
                          ?.filter((s) => s.trim())
                          .join(', ') || 'Not provided'}
                      </dd>
                    </div>
                  </dl>
                </section>
                {current.clinic ? (
                  <AvailabilityCalendar
                    doctor={member}
                    clinic={current.clinic}
                  />
                ) : (
                  !current.relatedError && (
                    <p>Availability is unavailable without a listed clinic.</p>
                  )
                )}
              </>
            ) : (
              <section
                className="member-profile__team"
                aria-labelledby="team-title"
              >
                <h2 id="team-title">Meet the doctors</h2>
                <p>
                  Explore doctor profiles or select a doctor below to see
                  available times.
                </p>
                {current.relatedError ? null : current.doctors?.length ? (
                  <div className="member-profile__grid">
                    {current.doctors.map((doctor) => (
                      <DoctorCard
                        key={doctor._id}
                        doctor={doctor}
                        clinicName={memberName(member)}
                      />
                    ))}
                  </div>
                ) : (
                  <p>No doctors are listed for this clinic yet.</p>
                )}
                {(current.doctors?.length || 0) >= 100 && (
                  <p>Showing up to 100 doctors at this clinic.</p>
                )}
                {!!current.doctors?.length && (
                  <ClinicAvailability
                    key={member._id}
                    clinic={member}
                    doctors={current.doctors}
                  />
                )}
              </section>
            )}
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
