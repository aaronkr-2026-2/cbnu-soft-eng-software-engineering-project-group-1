import { dateInZone } from '../booking';
import type {
  ClinicStatistics,
  ClinicStatisticsInput,
} from '../../types/workspace';
import {
  demoClinic,
  demoDoctor,
  demoPatient,
  type DemoAppointment,
  type DemoRole,
  type DemoSlot,
} from './fixtures';

export type DemoAction =
  | { type: 'book'; startsAt: string }
  | { type: 'cancel'; appointmentId: string }
  | {
      type: 'record-outcome';
      appointmentId: string;
      outcome: 'COMPLETED' | 'NO_SHOW';
    };

export type DemoFeedback = { kind: 'success' | 'error'; message: string };

type DemoAppointments = { slots: DemoSlot[]; appointments: DemoAppointment[] };
type ActionResult = {
  feedback: DemoFeedback;
  appointments?: DemoAppointment[];
};

export function demoDate(startsAt: string) {
  return dateInZone(new Date(startsAt), demoClinic.timezone);
}

export function visibleDemoAppointments(
  appointments: DemoAppointment[],
  role: DemoRole,
) {
  return appointments
    .filter((visit) =>
      role === 'Patient'
        ? visit.patientId === demoPatient.id
        : role === 'Doctor'
          ? visit.doctorId === demoDoctor.id
          : visit.clinicId === demoClinic.id,
    )
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export function demoSlotAvailable(
  slot: DemoSlot,
  appointments: DemoAppointment[],
  now: number,
) {
  return (
    slot.clinicId === demoClinic.id &&
    slot.doctorId === demoDoctor.id &&
    Date.parse(slot.startsAt) > now &&
    !appointments.some(
      (visit) =>
        visit.status === 'CONFIRMED' &&
        (visit.doctorId === slot.doctorId ||
          visit.patientId === demoPatient.id) &&
        visit.startsAt < slot.endsAt &&
        visit.endsAt > slot.startsAt,
    )
  );
}

export function demoCanCancel(
  visit: DemoAppointment,
  role: DemoRole,
  now: number,
) {
  const owned =
    (role === 'Patient' && visit.patientId === demoPatient.id) ||
    (role === 'Clinic' && visit.clinicId === demoClinic.id);
  return (
    owned && visit.status === 'CONFIRMED' && Date.parse(visit.startsAt) > now
  );
}

export function demoCanRecordOutcome(
  visit: DemoAppointment,
  role: DemoRole,
  now: number,
) {
  return (
    role === 'Clinic' &&
    visit.clinicId === demoClinic.id &&
    visit.status === 'CONFIRMED' &&
    Date.parse(visit.endsAt) <= now
  );
}

export function applyDemoAction(
  workspace: DemoAppointments,
  role: DemoRole,
  action: DemoAction,
  now: number,
): ActionResult {
  const { slots, appointments } = workspace;
  const fail = (message: string): ActionResult => ({
    feedback: { kind: 'error', message },
  });
  const saved = (next: DemoAppointment[], message: string): ActionResult => ({
    appointments: next,
    feedback: { kind: 'success', message },
  });

  if (action.type === 'book') {
    if (role !== 'Patient') return fail('Switch to Patient to book a visit.');
    const slot = slots.find((entry) => entry.startsAt === action.startsAt);
    if (!slot || !demoSlotAvailable(slot, appointments, now))
      return fail('That time is no longer available. Choose an open slot.');
    return saved(
      [
        ...appointments,
        {
          ...slot,
          id: `demo-booked-${appointments.length + 1}`,
          patientId: demoPatient.id,
          status: 'CONFIRMED',
        },
      ],
      'Appointment booked.',
    );
  }

  const visit = appointments.find((entry) => entry.id === action.appointmentId);
  if (!visit) return fail('This appointment is no longer available.');
  if (action.type === 'cancel') {
    if (!demoCanCancel(visit, role, now))
      return fail('This appointment can no longer be canceled in this view.');
    return saved(
      appointments.map((entry) =>
        entry === visit ? { ...entry, status: 'CANCELED' } : entry,
      ),
      'Appointment canceled.',
    );
  }
  if (!demoCanRecordOutcome(visit, role, now))
    return fail(
      'The clinic can record an outcome after a confirmed visit ends.',
    );
  if (action.outcome !== 'COMPLETED' && action.outcome !== 'NO_SHOW')
    return fail('Choose Completed or No-show.');
  return saved(
    appointments.map((entry) =>
      entry === visit ? { ...entry, status: action.outcome } : entry,
    ),
    action.outcome === 'COMPLETED'
      ? 'Visit marked completed.'
      : 'Visit marked no-show.',
  );
}

export function demoStatistics(
  appointments: DemoAppointment[],
  period: ClinicStatisticsInput,
  now: number,
): ClinicStatistics {
  const data: ClinicStatistics = {
    ...period,
    clinicTimezone: demoClinic.timezone,
    asOf: new Date(now).toISOString(),
    total: 0,
    pending: 0,
    confirmed: 0,
    upcoming: 0,
    inProgress: 0,
    awaitingOutcome: 0,
    canceled: 0,
    completed: 0,
    noShow: 0,
  };
  for (const visit of appointments) {
    if (visit.clinicId !== demoClinic.id) continue;
    const date = demoDate(visit.startsAt);
    if (date < period.fromDate || date > period.toDate) continue;
    data.total++;
    switch (visit.status) {
      case 'CONFIRMED':
        data.confirmed++;
        if (Date.parse(visit.startsAt) >= now) data.upcoming++;
        else if (Date.parse(visit.endsAt) > now) data.inProgress++;
        else data.awaitingOutcome++;
        break;
      case 'CANCELED':
        data.canceled++;
        break;
      case 'COMPLETED':
        data.completed++;
        break;
      case 'NO_SHOW':
        data.noShow++;
        break;
    }
  }
  return data;
}
