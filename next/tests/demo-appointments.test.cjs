const assert = require('node:assert/strict');
const { test } = require('node:test');
require('./helpers/hook-harness.cjs');
const { demoFixtures } = require('../libs/demo/fixtures.ts');
const {
  applyDemoAction,
  demoStatistics,
  visibleDemoAppointments,
} = require('../libs/demo/appointments.ts');
const { applyDemoCommand } = require('../libs/demo/session.ts');

const now = Date.parse('2026-01-31T14:59:00Z');
const fixtures = demoFixtures(now);
const [open, occupied] = fixtures.slots;
const booking = { type: 'book', startsAt: open.startsAt };
const futureVisit = 'demo-upcoming';
const elapsedVisit = 'demo-awaiting-outcome';
const canceled = { type: 'cancel', appointmentId: futureVisit };
const outcome = {
  type: 'record-outcome',
  outcome: 'COMPLETED',
  appointmentId: elapsedVisit,
};

function rejected(result) {
  assert.equal(result.feedback.kind, 'error');
  assert.equal(result.appointments, undefined);
}

test('booking uses offered slots and one confirmed record across the three roles', () => {
  rejected(
    applyDemoAction(
      fixtures,
      'Patient',
      { type: 'book', startsAt: occupied.startsAt },
      now,
    ),
  );
  rejected(
    applyDemoAction(
      fixtures,
      'Patient',
      { type: 'book', startsAt: 'unoffered' },
      now,
    ),
  );
  rejected(applyDemoAction(fixtures, 'Clinic', booking, now));
  rejected(
    applyDemoAction(fixtures, 'Patient', booking, Date.parse(open.startsAt)),
  );
  const result = applyDemoAction(fixtures, 'Patient', booking, now);
  assert.equal(result.feedback.kind, 'success');
  const visit = result.appointments.at(-1);
  assert.equal(visit.status, 'CONFIRMED');
  assert.equal(visit.startsAt, open.startsAt);
  for (const role of ['Patient', 'Doctor', 'Clinic'])
    assert.ok(
      visibleDemoAppointments(result.appointments, role).includes(visit),
    );
  rejected(
    applyDemoAction(
      { ...fixtures, appointments: result.appointments },
      'Patient',
      booking,
      now,
    ),
  );
});

test('only eligible owners can cancel and cancellation reopens the original slot', () => {
  rejected(applyDemoAction(fixtures, 'Doctor', canceled, now));
  rejected(
    applyDemoAction(
      fixtures,
      'Patient',
      canceled,
      Date.parse(occupied.startsAt),
    ),
  );
  const otherPatient = {
    ...fixtures,
    appointments: fixtures.appointments.map((visit) =>
      visit.id === futureVisit
        ? { ...visit, patientId: 'someone-else' }
        : visit,
    ),
  };
  rejected(applyDemoAction(otherPatient, 'Patient', canceled, now));
  for (const role of ['Clinic', 'Patient']) {
    const { appointments } = applyDemoAction(fixtures, role, canceled, now);
    assert.equal(
      appointments.find((visit) => visit.id === futureVisit).status,
      'CANCELED',
    );
    const released = { ...fixtures, appointments };
    rejected(applyDemoAction(released, role, canceled, now));
    assert.equal(
      applyDemoAction(
        released,
        'Patient',
        {
          type: 'book',
          startsAt: occupied.startsAt,
        },
        now,
      ).feedback.kind,
      'success',
    );
  }
});

test('only the clinic can record an outcome at or after the end of a confirmed visit', () => {
  const end = Date.parse(
    fixtures.appointments.find((visit) => visit.id === elapsedVisit).endsAt,
  );
  rejected(applyDemoAction(fixtures, 'Doctor', outcome, now));
  rejected(applyDemoAction(fixtures, 'Clinic', outcome, end - 1));
  rejected(
    applyDemoAction(
      fixtures,
      'Clinic',
      { ...outcome, appointmentId: futureVisit },
      now,
    ),
  );
  for (const value of ['COMPLETED', 'NO_SHOW']) {
    const { appointments } = applyDemoAction(
      fixtures,
      'Clinic',
      { ...outcome, outcome: value },
      end,
    );
    assert.equal(
      appointments.find((visit) => visit.id === elapsedVisit).status,
      value,
    );
    rejected(
      applyDemoAction({ ...fixtures, appointments }, 'Clinic', outcome, now),
    );
  }
});

test('reports count by scheduled Seoul day and match FI-05 time boundaries', () => {
  const period = { fromDate: '2026-01-30', toDate: '2026-02-01' };
  const before = demoStatistics(fixtures.appointments, period, now);
  assert.deepEqual(
    [
      before.total,
      before.upcoming,
      before.awaitingOutcome,
      before.canceled,
      before.completed,
      before.noShow,
    ],
    [5, 1, 1, 1, 1, 1],
  );
  const { appointments } = applyDemoAction(fixtures, 'Clinic', canceled, now);
  const day = { fromDate: '2026-02-01', toDate: '2026-02-01' };
  assert.equal(demoStatistics(appointments, day, now).canceled, 1);
  assert.equal(demoStatistics(appointments, day, now).upcoming, 0);
  const starts = Date.parse(occupied.startsAt);
  const ends = Date.parse(occupied.endsAt);
  assert.equal(demoStatistics(fixtures.appointments, day, starts).upcoming, 1);
  assert.equal(
    demoStatistics(fixtures.appointments, day, starts + 1).inProgress,
    1,
  );
  assert.equal(
    demoStatistics(fixtures.appointments, day, ends).awaitingOutcome,
    1,
  );
});

test('an appointment confirmation is fenced by role, generation, session ID and expiry', () => {
  const session = {
    kind: 'active',
    id: 'original',
    generation: 1,
    seed: now,
    expiresAt: now + 3600000,
    role: 'Patient',
    ...fixtures,
  };
  const command = {
    type: 'appointment',
    action: booking,
    role: 'Patient',
    expected: { id: session.id, generation: session.generation },
  };
  for (const current of [
    { ...session, role: 'Doctor' },
    { ...session, generation: 2 },
    { ...session, id: 'replacement' },
  ]) {
    const result = applyDemoCommand(current, command, now);
    assert.equal(result.snapshot, current);
    assert.equal(result.feedback.kind, 'error');
  }
  const expired = applyDemoCommand(session, command, session.expiresAt);
  assert.deepEqual(expired.snapshot, { kind: 'expired' });
  assert.equal(expired.feedback.kind, 'error');
  assert.equal(
    applyDemoCommand(session, command, now).snapshot.appointments.length,
    6,
  );
});
