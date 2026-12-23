const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHookHarness, deferred } = require('./helpers/hook-harness.cjs');
const { BookingError } = require('../libs/api/booking.ts');
const {
  reviewDetailsReady,
  timezoneLabel,
  receiptHeading,
  receiptLink,
} = require('../libs/booking-review.ts');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { CommitmentView } = require('../components/booking/CommitmentView.tsx');
const doctorId = 'a'.repeat(24),
  clinicId = 'b'.repeat(24),
  recordId = 'c'.repeat(24);
const target = {
  doctorId,
  clinicId,
  specialty: 'DENTIST',
  startsAt: '2035-01-01T00:00:00.000Z',
};
const profiles = {
  [doctorId]: {
    _id: doctorId,
    memberNick: 'doctor',
    memberFullName: 'Doctor Kim',
    memberType: 'DOCTOR',
    memberStatus: 'ACTIVE',
    doctorClinicStatus: 'APPROVED',
    doctorSpecializations: ['DENTIST'],
    clinicId,
  },
  [clinicId]: {
    _id: clinicId,
    memberNick: 'clinic',
    clinicName: 'Seoul Clinic',
    memberType: 'CLINIC',
    memberStatus: 'ACTIVE',
    clinicTimezone: 'Asia/Seoul',
    memberAddress: 'Seoul address',
  },
};
const action = { kind: 'APPOINTMENT', operation: 'CREATE', target };
const row = (status = 'CONFIRMED') => ({
  ...target,
  _id: recordId,
  status,
  endsAt: '2035-01-01T00:30:00.000Z',
  version: 'v1',
});
function setup({
  readProfiles = () => profiles,
  api = {},
  current = action,
  component = 'useCareAction',
  onChangeTime = () => {},
} = {}) {
  const events = [];
  const h = createHookHarness(
    {
      '../../libs/hooks/usePublicProfiles': { usePublicProfiles: readProfiles },
      '../../libs/api/booking': {
        BookingError,
        targetRecords: async () => [],
        detail: async () => row(),
        execute: async (current) => ({
          kind: current.kind,
          operation: current.operation,
          record: row(),
        }),
        ...api,
      },
    },
    'components/booking',
  );
  const loaded = h.load(component);
  h.mount(() =>
    loaded[component]({
      action: current,
      open: true,
      onUncertain: () => events.push('uncertain'),
      onComplete: () => events.push('complete'),
      onUnavailable: () => events.push('refresh'),
      onChangeTime,
    }),
  );
  return { h, events };
}
function nodes(tree) {
  if (!tree || typeof tree !== 'object') return [];
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  return [tree, ...nodes(tree.props?.children)];
}
const button = (tree, label) =>
  nodes(tree).find((node) => node.props?.children === label);
test('review requires matching active doctor/clinic identity and valid timezone, but permits missing optional photo/address', () => {
  assert.equal(reviewDetailsReady(target, profiles), true);
  for (const bad of [
    {},
    {
      ...profiles,
      [doctorId]: { ...profiles[doctorId], clinicId: 'd'.repeat(24) },
    },
    { ...profiles, [clinicId]: { ...profiles[clinicId], clinicTimezone: '' } },
    {
      ...profiles,
      [clinicId]: { ...profiles[clinicId], clinicTimezone: 'bad/timezone' },
    },
    {
      ...profiles,
      [doctorId]: { ...profiles[doctorId], doctorClinicStatus: 'PENDING' },
    },
  ])
    assert.equal(reviewDetailsReady(target, bad), false);
  assert.equal(
    reviewDetailsReady(target, {
      ...profiles,
      [clinicId]: { ...profiles[clinicId], memberAddress: undefined },
    }),
    true,
  );
});
test('detailed summary shows doctor image, clinic address, start/end times, duration and Korea timezone', () => {
  const html = renderToStaticMarkup(
    React.createElement(CommitmentView, {
      value: target,
      profiles,
      detailed: true,
    }),
  );
  for (const text of [
    'Doctor Kim',
    'Seoul Clinic',
    'Seoul address',
    '9:00 AM',
    '9:30 AM',
    '30-minute visit',
    'Korea time (KST, UTC+9)',
    'care-doctor-photo',
  ])
    assert.ok(html.includes(text), text);
  assert.equal(timezoneLabel('America/New_York'), 'America/New_York');
  const absent = renderToStaticMarkup(
    React.createElement(CommitmentView, {
      value: { ...target, startsAt: 'invalid' },
      profiles: {},
      detailed: true,
    }),
  );
  assert.match(absent, /Time details unavailable/);
  assert.match(absent, /Address not provided/);
});
test('receipt heading reflects actual status and links to the returned record and kind', () => {
  const receipt = { kind: 'APPOINTMENT', record: row(), operation: 'CREATE' };
  assert.equal(receiptHeading(receipt), 'Appointment confirmed');
  assert.equal(receiptLink(receipt), `/appointments?appointmentId=${recordId}`);
  const wait = { ...receipt, kind: 'WAITLIST', record: row('ACTIVE') };
  assert.equal(receiptHeading(wait), 'You’re on the waitlist');
  assert.equal(receiptLink(wait), `/waitlist?waitlistId=${recordId}`);
  assert.equal(
    receiptHeading({ ...receipt, record: row('CANCELED') }),
    'Current status: Canceled',
  );
});
test('missing details block writes and retry can recover without changing the selected action', async () => {
  let map = {},
    writes = 0;
  const attempts = [];
  const { h } = setup({
    readProfiles: (_ids, retry) => {
      attempts.push(retry);
      return map;
    },
    api: {
      execute: async (current) => {
        writes++;
        return {
          kind: current.kind,
          record: row(),
          operation: current.operation,
        };
      },
    },
  });
  let state = await h.flush();
  assert.equal(state.detailsReady, false);
  await state.submit();
  assert.equal(writes, 0);
  map = profiles;
  state.retryProfiles();
  state = await h.flush();
  assert.equal(attempts.at(-1), 1);
  assert.equal(state.detailsReady, true);
  assert.deepEqual(state.current.target, target);
  await state.submit();
  state = await h.flush();
  assert.equal(writes, 1);
  assert.equal(state.title, 'Appointment confirmed');
  await state.submit();
  assert.equal(writes, 1);
  h.unmount();
});
test('known occupied rejection refreshes reads and prevents stale resubmission without claiming success', async () => {
  let writes = 0;
  const { h, events } = setup({
    api: {
      execute: async () => {
        writes++;
        throw new BookingError('Occupied', 'CONFLICT', {
          reason: 'SLOT_OCCUPIED',
          existingCommitments: [],
          choices: ['KEEP'],
        });
      },
    },
  });
  let state = await h.flush();
  await state.submit();
  state = await h.flush();
  assert.equal(state.unavailable, true);
  assert.equal(state.uncertain, false);
  assert.equal(state.receipt, undefined);
  assert.equal(
    state.error,
    'This time is no longer available. Choose another time.',
  );
  assert.deepEqual(events, ['refresh']);
  await state.submit();
  assert.equal(writes, 1);
  h.unmount();
});
test('an ordinary overlap remains an overlap and does not become unavailable-slot recovery', async () => {
  const { h, events } = setup({
    api: {
      execute: async () => {
        throw new BookingError('Overlaps another visit', 'CONFLICT', {
          reason: 'PATIENT_OVERLAP',
          existingCommitments: [],
          choices: [],
        });
      },
    },
  });
  let state = await h.flush();
  await state.submit();
  state = await h.flush();
  assert.equal(state.unavailable, false);
  assert.match(state.error, /Overlaps/);
  assert.deepEqual(events, []);
  h.unmount();
});
test('uncertain recovery remains read-only even when public details become unavailable', async () => {
  let map = profiles,
    reads = 0,
    writes = 0;
  const { h } = setup({
    readProfiles: () => map,
    api: {
      targetRecords: async () => {
        if (++reads === 2) throw Error('offline');
        return reads === 1 ? [] : [row()];
      },
      execute: async () => {
        writes++;
        throw new BookingError('Lost reply', '', undefined, true);
      },
    },
  });
  let state = await h.flush();
  await state.submit();
  state = await h.flush();
  assert.equal(state.uncertain, true);
  map = {};
  h.rerender();
  state = await h.flush();
  assert.equal(state.detailsReady, false);
  await state.submit();
  state = await h.flush();
  assert.equal(state.receipt.record._id, recordId);
  assert.equal(writes, 1);
  h.unmount();
});
test('Change time passes the currently reviewed replacement and original without writing', async () => {
  let writes = 0,
    changed;
  const original = { ...row(), id: recordId, kind: 'APPOINTMENT' };
  const current = { ...action, operation: 'REPLACE', original };
  const { h } = setup({
    component: 'ActionDialog',
    current,
    onChangeTime: (value) => {
      changed = value;
    },
    api: {
      execute: async () => {
        writes++;
      },
    },
  });
  const tree = await h.flush();
  assert.equal(button(tree, 'Confirm replacement').props.disabled, false);
  button(tree, 'Change time').props.onClick();
  assert.deepEqual(changed, current);
  assert.equal(writes, 0);
  h.unmount();
});
test('pending confirmation locks Change time and closes, guarding rapid duplicate submissions', async () => {
  let writes = 0;
  const pending = deferred();
  const { h } = setup({
    component: 'ActionDialog',
    api: {
      execute: async () => {
        writes++;
        return pending.promise;
      },
    },
  });
  let tree = await h.flush();
  assert.equal(button(tree, 'Confirm appointment').props.disabled, false);
  button(tree, 'Confirm appointment').props.onClick();
  tree = await h.flush();
  assert.equal(button(tree, 'Change time').props.disabled, true);
  assert.equal(button(tree, 'Close review').props.disabled, true);
  assert.equal(writes, 1);
  pending.resolve({ kind: 'APPOINTMENT', operation: 'CREATE', record: row() });
  tree = await h.flush();
  assert.ok(button(tree, 'View my appointments'));
  assert.equal(
    button(tree, 'View my appointments').props.href,
    `/appointments?appointmentId=${recordId}`,
  );
  h.unmount();
});
test('retrying public profile reads discards old maps and ignores aborted late replies', async () => {
  const reads = [];
  const h = createHookHarness(
    {
      '../api/booking': {
        publicMember: (id, signal) => {
          const read = { ...deferred(), id, signal };
          reads.push(read);
          return read.promise;
        },
      },
    },
    'libs/hooks',
  );
  const { usePublicProfiles } = h.load('usePublicProfiles');
  let retry = 0;
  h.mount(() => usePublicProfiles([doctorId], retry));
  await h.flush();
  const first = reads[0];
  retry++;
  h.rerender();
  assert.deepEqual(await h.flush(), {});
  assert.equal(first.signal.aborted, true);
  reads[1].resolve(profiles[doctorId]);
  let state = await h.flush();
  assert.equal(state[doctorId].memberFullName, 'Doctor Kim');
  first.resolve({ ...profiles[doctorId], memberFullName: 'Old' });
  state = await h.flush();
  assert.equal(state[doctorId].memberFullName, 'Doctor Kim');
  h.unmount();
});
