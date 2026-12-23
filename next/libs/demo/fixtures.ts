import { dateInZone } from '../booking';
import { shiftDay } from '../booking-calendar';
import { clinicMidnight } from '../workspace';
import type { Target } from '../../types/booking';

export const demoRoles = ['Patient', 'Doctor', 'Clinic'] as const;
export type DemoRole = (typeof demoRoles)[number];

export const demoClinic = {
  id: 'demo-clinic',
  name: 'Maple Grove Clinic',
  timezone: 'Asia/Seoul',
};
export const demoDoctor = { id: 'demo-doctor', name: 'Dr. Mina Park' };
export const demoPatient = { id: 'demo-patient', name: 'Jisoo Lee' };

export type DemoSlot = Target & { endsAt: string };
export type DemoAppointment = DemoSlot & {
  id: string;
  patientId: string;
  status: 'CONFIRMED' | 'CANCELED' | 'COMPLETED' | 'NO_SHOW';
};

export function demoFixtures(seed: number) {
  const today = dateInZone(new Date(seed), demoClinic.timezone);
  const yesterday = Date.parse(clinicMidnight(shiftDay(today, -1), demoClinic.timezone));
  const tomorrow = Date.parse(clinicMidnight(shiftDay(today, 1), demoClinic.timezone));
  const halfHour = 30 * 60 * 1000;

  function slot(midnight: number, hour: number): DemoSlot {
    const startsAt = midnight + hour * 60 * 60 * 1000;
    return {
      doctorId: demoDoctor.id,
      clinicId: demoClinic.id,
      specialty: 'DERMATOLOGIST',
      startsAt: new Date(startsAt).toISOString(),
      endsAt: new Date(startsAt + halfHour).toISOString(),
    };
  }

  function appointment(
    id: string,
    midnight: number,
    hour: number,
    status: DemoAppointment['status'],
  ): DemoAppointment {
    return { ...slot(midnight, hour), id, patientId: demoPatient.id, status };
  }

  return {
    slots: [slot(tomorrow, 10), slot(tomorrow, 14)],
    appointments: [
      appointment('demo-upcoming', tomorrow, 14, 'CONFIRMED'),
      appointment('demo-awaiting-outcome', yesterday, 10, 'CONFIRMED'),
      appointment('demo-completed', yesterday, 11, 'COMPLETED'),
      appointment('demo-no-show', yesterday, 13, 'NO_SHOW'),
      appointment('demo-canceled', yesterday, 14, 'CANCELED'),
    ],
  };
}
