import { useEffect, useRef, useState } from 'react';
import type { NextRouter } from 'next/router';
import type { AvailabilityMode } from '../../libs/profile-availability';
import type { useBookingSlots } from './useBookingSlots';
import { publicMember } from '../../libs/api/booking';
import { fetchMembers, type PublicMember } from '../../libs/api/public-members';
import { dateInZone, idPattern } from '../../libs/booking';
import { workingDate } from '../../libs/booking-calendar';
import { linkedBookingTarget } from '../../libs/notification';

export function useBookingSelection(router: NextRouter) {
  const linkedTarget = linkedBookingTarget(router.query);
  const linkedKey = linkedTarget
    ? `${linkedTarget.doctorId}:${linkedTarget.clinicId}:${linkedTarget.specialty}:${linkedTarget.startsAt}`
    : '';
  const [doctorsLoadedFor, setDoctorsLoadedFor] = useState('');
  const reviewRequested = router.query.review === '1';
  const [clinics, setClinics] = useState<PublicMember[]>([]),
    [doctors, setDoctors] = useState<PublicMember[]>([]),
    [clinicId, setClinicId] = useState(''),
    [doctorId, setDoctorId] = useState(''),
    [specialty, setSpecialty] = useState(''),
    [date, setDate] = useState(''),
    [month, setMonth] = useState(''),
    [mode, setMode] = useState<AvailabilityMode>('APPOINTMENT');
  const [selected, setSelected] = useState(''),
    [loading, setLoading] = useState('clinics'),
    [error, setError] = useState(''),
    [retry, setRetry] = useState(0),
    [directoryRetry, setDirectoryRetry] = useState(0);
  const previousClinic = useRef('');
  useEffect(() => {
    setMode('APPOINTMENT');
    if (linkedTarget) {
      setClinicId(linkedTarget.clinicId);
      setDoctorId(linkedTarget.doctorId);
      setSpecialty(linkedTarget.specialty);
      setSelected('');
    }
    // Target/entry intent changes reapply the link; ordinary edits never do.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkedKey, reviewRequested]);
  const clinic = clinics.find((row) => row._id === clinicId),
    doctor = doctors.find((row) => row._id === doctorId);
  useEffect(() => {
    if (!router.isReady) return;
    const controller = new AbortController();
    setLoading('clinics');
    setError('');
    const requested =
      typeof router.query.clinicId === 'string' &&
      idPattern.test(router.query.clinicId)
        ? router.query.clinicId
        : '';
    void fetchMembers(undefined, controller.signal)
      .then(async (rows) => {
        if (requested && !rows.some((row) => row._id === requested)) {
          try {
            const extra = await publicMember(requested, controller.signal);
            if (extra.memberType === 'CLINIC') rows = [...rows, extra];
          } catch {
            /* directory error displayed by normal selection */
          }
        }
        if (!controller.signal.aborted) {
          setClinics(rows);
          if (requested && rows.some((row) => row._id === requested))
            setClinicId((current) => current || requested);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError('We could not load clinics. Try again.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading('');
      });
    return () => controller.abort();
  }, [router.isReady, router.query.clinicId, directoryRetry]);
  useEffect(() => {
    if (previousClinic.current !== clinicId) {
      setDoctorsLoadedFor('');
      setDoctors([]);
      setDoctorId('');
      setSpecialty('');
      setSelected('');
      previousClinic.current = clinicId;
    }
    if (!clinicId) return;
    const controller = new AbortController();
    setLoading('doctors');
    setError('');
    void fetchMembers(clinicId, controller.signal)
      .then(async (rows) => {
        const requested =
          typeof router.query.doctorId === 'string'
            ? router.query.doctorId
            : '';
        if (
          idPattern.test(requested) &&
          !rows.some((row) => row._id === requested)
        ) {
          try {
            const extra = await publicMember(requested, controller.signal);
            if (
              extra.memberType === 'DOCTOR' &&
              extra.clinicId === clinicId &&
              extra.doctorClinicStatus === 'APPROVED' &&
              extra.memberStatus === 'ACTIVE'
            )
              rows = [...rows, extra];
          } catch {
            /* Public lookup failure does not invent a bookable doctor. */
          }
        }
        if (controller.signal.aborted) return;
        setDoctors(rows);
        setDoctorsLoadedFor(clinicId);
        setDoctorId((current) =>
          rows.some((row) => row._id === current)
            ? current
            : rows.some((row) => row._id === requested)
              ? requested
              : '',
        );
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError('We could not load this care team. Try again.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading('');
      });
    return () => controller.abort();
  }, [clinicId, router.query.doctorId, directoryRetry]);
  useEffect(() => {
    setSpecialty((current) =>
      doctor?.doctorSpecializations?.includes(current)
        ? current
        : linkedTarget?.doctorId === doctorId &&
            doctor?.doctorSpecializations?.includes(linkedTarget.specialty)
          ? linkedTarget.specialty
          : doctor?.doctorSpecializations?.[0] || '',
    );
  }, [doctorId, doctor, linkedTarget?.specialty, linkedTarget?.doctorId]);
  useEffect(() => {
    if (clinic?.clinicTimezone) {
      try {
        const targetDate = dateInZone(
          linkedTarget?.clinicId === clinicId
            ? new Date(linkedTarget.startsAt)
            : new Date(),
          clinic.clinicTimezone,
        );
        // Exact-slot links retain their date so a closed target is explained.
        const initialDate =
          linkedTarget?.clinicId === clinicId
            ? targetDate
            : workingDate(targetDate);
        setDate(initialDate);
        const currentMonth = dateInZone(
          new Date(),
          clinic.clinicTimezone,
        ).slice(0, 7);
        setMonth(
          initialDate.slice(0, 7) < currentMonth
            ? currentMonth
            : initialDate.slice(0, 7),
        );
      } catch {
        setDate('');
      }
    }
  }, [
    clinicId,
    clinic?.clinicTimezone,
    linkedTarget?.startsAt,
    linkedTarget?.clinicId,
  ]);
  useEffect(() => {
    setSelected('');
  }, [clinicId, doctorId, specialty, date, month, mode]);
  return {
    clinics,
    doctors,
    clinicId,
    doctorId,
    specialty,
    date,
    month,
    mode,
    selected,
    loading,
    error,
    retry,
    linkedTarget,
    linkedKey,
    doctorsLoadedFor,
    reviewRequested,
    clinic,
    doctor,
    setClinicId,
    setDoctorId,
    setSpecialty,
    setDate,
    setMonth,
    setMode,
    setSelected,
    setLoading,
    setError,
    setRetry,
    setDirectoryRetry,
  };
}

export type BookingDraft = ReturnType<typeof useBookingSelection>;
export type BookingSelection = BookingDraft &
  ReturnType<typeof useBookingSlots>;
