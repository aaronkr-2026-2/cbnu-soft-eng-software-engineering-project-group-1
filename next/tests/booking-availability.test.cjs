const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { createHookHarness, deferred } = require('./helpers/hook-harness.cjs');
const { eligibleSlotDays } = require('../libs/profile-availability.ts');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const {
  BookingCalendar,
} = require('../components/booking/BookingCalendar.tsx');
const {
  AppointmentTimeSelection,
} = require('../components/booking/BookingFormViews.tsx');
const active = [];
afterEach(() => active.splice(0).forEach((h) => h.unmount()));
const clinicId = 'a'.repeat(24),
  doctorId = 'b'.repeat(24);
const target = {
  clinicId,
  doctorId,
  specialty: 'DENTIST',
  startsAt: '2035-01-01T01:00:00.000Z',
};
const clinic = {
  _id: clinicId,
  memberNick: 'clinic',
  clinicTimezone: 'Asia/Seoul',
};
const doctor = {
  _id: doctorId,
  memberNick: 'doctor',
  doctorSpecializations: ['DENTIST', 'SURGEON'],
};
const slot = {
  ...target,
  state: 'AVAILABLE',
  endsAt: '2035-01-01T01:30:00.000Z',
  clinicTimezone: 'Asia/Seoul',
  canJoinWaitlist: false,
  waitlistEligible: false,
};
const occupied = {
  ...slot,
  startsAt: '2035-01-02T01:00:00.000Z',
  state: 'OCCUPIED',
  canJoinWaitlist: true,
  waitlistEligible: true,
};
function flow(read = async () => [slot, occupied]) {
  const api = {
    fetchMembers: async (id) => (id ? [doctor] : [clinic]),
    availableSlots: read,
  };
  const h = createHookHarness(
    { '../../libs/api/booking': api, '../../libs/api/public-members': api },
    'components/booking',
  );
  const { useBookingSelection } = h.load('useBookingSelection');
  const { useBookingSlots } = h.load('useBookingSlots');
  h.mount(() => {
    const draft = useBookingSelection({ isReady: true, query: target });
    return { ...draft, ...useBookingSlots(draft) };
  });
  active.push(h);
  return h;
}
test('book and waitlist modes enable only their eligible clinic-local dates, excluding held, past and gated slots', () => {
  const now = Date.parse('2034-12-30T00:00:00Z');
  const rows = [
    slot,
    occupied,
    { ...occupied, startsAt: '2035-01-03T01:00:00Z', state: 'UNAVAILABLE' },
    { ...occupied, startsAt: '2035-01-04T01:00:00Z', canJoinWaitlist: false },
    { ...slot, startsAt: '2034-12-29T01:00:00Z' },
  ];
  assert.deepEqual(
    [...eligibleSlotDays(rows, 'Asia/Seoul', now).keys()],
    ['2035-01-01'],
  );
  assert.deepEqual(
    [...eligibleSlotDays(rows, 'Asia/Seoul', now, 'WAITLIST').keys()],
    ['2035-01-02'],
  );
  assert.deepEqual(
    [
      ...eligibleSlotDays(
        [occupied],
        'Asia/Seoul',
        Date.parse(occupied.startsAt) - 48 * 3600000 + 1,
        'WAITLIST',
      ).keys(),
    ],
    [],
  );
});
test('one bounded month read serves date changes without duplicate API calls', async () => {
  const requests = [];
  const h = flow(async (target, from, signal, to) => {
    requests.push({ target, from, to });
    return [slot, occupied, { ...slot, startsAt: '2035-01-03T01:00:00Z' }];
  });
  let state = await h.flush();
  assert.equal(requests.at(-1).from, '2035-01-01');
  assert.equal(requests.at(-1).to, '2035-01-31');
  const count = requests.length;
  state.setDate('2035-01-03');
  state = await h.flush();
  assert.equal(requests.length, count);
  assert.equal(state.slots.length, 1);
  assert.equal(state.selected, '');
  assert.deepEqual(state.availableDates, ['2035-01-01', '2035-01-03']);
});
test('switching mode hides old eligibility immediately, aborts the old read, and clears incompatible times', async () => {
  const reads = [];
  const h = flow((_target, _date, signal) => {
    const item = { ...deferred(), signal };
    reads.push(item);
    return item.promise;
  });
  let state = await h.flush();
  const old = reads.at(-1);
  state.setMode('WAITLIST');
  state = await h.flush();
  assert.equal(old.signal.aborted, true);
  assert.equal(state.selected, '');
  assert.deepEqual(state.availableDates, []);
  assert.equal(state.availabilityLoading, true);
  old.resolve([slot]);
  state = await h.flush();
  assert.deepEqual(state.availableDates, []);
  reads.at(-1).resolve([slot, occupied]);
  state = await h.flush();
  assert.deepEqual(state.availableDates, ['2035-01-02']);
  state.setDate('2035-01-02');
  state = await h.flush();
  state.setSelected(occupied.startsAt);
  state = await h.flush();
  assert.equal(state.slot.state, 'OCCUPIED');
  state.setMode('APPOINTMENT');
  state = await h.flush();
  assert.equal(state.slot, undefined);
  assert.equal(state.selected, '');
  reads.at(-1).resolve([slot, occupied]);
  state = await h.flush();
  assert.deepEqual(state.availableDates, ['2035-01-01']);
  assert.equal(state.slot, undefined);
});
test('month reads reject late responses, errors disable unknown dates, and retry retains the month/date', async () => {
  const reads = [];
  const h = flow((_target, from, signal, to) => {
    const item = { ...deferred(), from, to, signal };
    reads.push(item);
    return item.promise;
  });
  let state = await h.flush();
  const old = reads.at(-1);
  state.setMonth('2035-02');
  state.setDate('2035-02-01');
  state = await h.flush();
  assert.equal(old.signal.aborted, true);
  assert.equal(reads.at(-1).to, '2035-02-28');
  old.resolve([slot]);
  state = await h.flush();
  assert.deepEqual(state.availableDates, []);
  reads.at(-1).reject(Error('offline'));
  state = await h.flush();
  assert.match(state.error, /load availability/);
  assert.deepEqual(state.slots, []);
  assert.equal(state.checkedSlotsKey, '');
  state.setRetry((x) => x + 1);
  state = await h.flush();
  assert.equal(state.month, '2035-02');
  assert.equal(state.date, '2035-02-01');
  assert.equal(state.error, '');
  reads.at(-1).resolve([{ ...slot, startsAt: '2035-02-01T01:00:00Z' }]);
  state = await h.flush();
  assert.deepEqual(state.availableDates, ['2035-02-01']);
  assert.equal(state.selected, '');
});
function dateButtons(html) {
  return [...html.matchAll(/<button\b([^>]*)>(\d+)<\/button>/g)].map(
    (match) => ({ attrs: match[1], day: Number(match[2]) }),
  );
}
test('shared calendar keeps full/closed/past dates disabled and roving focus restricted to available dates', () => {
  const props = {
    value: '2035-01-08',
    minimum: '2035-01-03',
    month: '2035-01',
    disabled: false,
    availableDates: ['2035-01-02', '2035-01-08'],
    onChange() {},
    onMonthChange() {},
  };
  const html = renderToStaticMarkup(
    React.createElement(BookingCalendar, props),
  );
  const buttons = dateButtons(html);
  assert.equal(buttons.length, 31);
  for (const button of buttons) {
    if (button.day === 8) {
      assert.doesNotMatch(button.attrs, /disabled/);
      assert.match(button.attrs, /tabindex="0"/);
    } else {
      assert.match(button.attrs, /disabled/);
      assert.match(button.attrs, /tabindex="-1"/);
    }
  }
  const pending = renderToStaticMarkup(
    React.createElement(BookingCalendar, { ...props, loading: true }),
  );
  assert.equal(
    dateButtons(pending).every((button) => button.attrs.includes('disabled')),
    true,
  );
  assert.match(pending, /aria-busy="true"/);
});
test('waitlist mode honestly explains disabled enrollment and shows only eligible waitlist times', async () => {
  const h = flow(async () => [{ ...occupied, canJoinWaitlist: false }]);
  let state = await h.flush();
  state.setMode('WAITLIST');
  state = await h.flush();
  const html = renderToStaticMarkup(
    React.createElement(AppointmentTimeSelection, {
      selection: state,
      uncertain: false,
    }),
  );
  assert.match(html, /enrollment is currently unavailable/);
  assert.match(html, /not a confirmed appointment/);
  assert.match(html, /48 hours/);
  assert.equal((html.match(/name="appointment-time"/g) || []).length, 0);
});
test('a waitlist time stops being selectable as the live clock crosses its 48-hour cutoff', async (context) => {
  let now = Date.parse(occupied.startsAt) - 48 * 3600000;
  let tick;
  context.mock.method(Date, 'now', () => now);
  context.mock.method(global, 'setInterval', (callback) => {
    tick = callback;
    return 123;
  });
  context.mock.method(global, 'clearInterval', () => {});
  const h = flow();
  let state = await h.flush();
  state.setMode('WAITLIST');
  state.setDate('2035-01-02');
  state = await h.flush();
  state.setSelected(occupied.startsAt);
  state = await h.flush();
  assert.equal(state.slot.startsAt, occupied.startsAt);
  now++;
  tick();
  state = await h.flush();
  assert.equal(state.slot, undefined);
  assert.deepEqual(state.availableDates, []);
  h.unmount();
});
