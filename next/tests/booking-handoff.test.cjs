const { test, afterEach } = require('node:test');
const activeHarnesses = [];
afterEach(() => activeHarnesses.splice(0).forEach((h) => h.unmount()));
const assert = require('node:assert/strict');
const { createHookHarness, deferred } = require('./helpers/hook-harness.cjs');
const { bookingSlotReadKey } = require('../libs/booking-handoff.ts');
const {
  slotBookingLink,
  linkedBookingTarget,
} = require('../libs/notification.ts');
const { authReturn } = require('../libs/auth-return.ts');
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
  memberNick: 'Clinic',
  clinicTimezone: 'Asia/Seoul',
};
const doctor = {
  _id: doctorId,
  memberNick: 'Doctor',
  doctorSpecializations: ['DENTIST', 'SURGEON'],
};
const slot = {
  ...target,
  endsAt: '2035-01-01T01:30:00.000Z',
  state: 'AVAILABLE',
  canJoinWaitlist: false,
  clinicTimezone: 'Asia/Seoul',
};
function flow({
  query = { ...target, review: '1' },
  read = async () => [slot],
  blocked = false,
} = {}) {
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
  const { useBookingHandoff } = h.load('useBookingHandoff');
  const reviews = [];
  const router = { isReady: true, query };
  h.mount(() => {
    const draft = useBookingSelection(router);
    const selection = { ...draft, ...useBookingSlots(draft) };
    const handoff = useBookingHandoff({
      selection,
      blocked,
      onReview: () => reviews.push(selection.slot),
    });
    return { selection, handoff };
  });
  activeHarnesses.push(h);
  return { h, router, reviews };
}
test('only profile opt-in links request review, and exact selections survive a safe sign-in return', () => {
  const profile = slotBookingLink(target, { review: true });
  const query = Object.fromEntries(
    new URL(profile, 'https://example.test').searchParams,
  );
  assert.equal(query.review, '1');
  assert.deepEqual(linkedBookingTarget(query), target);
  assert.equal(authReturn(profile), profile);
  assert.equal(authReturn('https://evil.example/book?review=1'), '/');
  assert.equal(
    new URL(slotBookingLink(target), 'https://example.test').searchParams.has(
      'review',
    ),
    false,
  );
});
test('opens review once only after the current target read succeeds, without submitting a write', async () => {
  const read = deferred();
  const { h, reviews } = flow({ read: () => read.promise });
  let state = await h.flush();
  assert.equal(reviews.length, 0);
  assert.match(state.handoff.message, /Checking/);
  read.resolve([slot]);
  state = await h.flush();
  assert.equal(reviews.length, 1);
  assert.deepEqual(reviews[0], slot);
  h.rerender();
  await h.flush();
  state.selection.setRetry((n) => n + 1);
  await h.flush();
  assert.equal(reviews.length, 1);
  h.unmount();
});
test('unavailable or waitlist-eligible profile times never auto-open or silently select a waitlist', async () => {
  for (const rows of [
    [],
    [{ ...slot, state: 'OCCUPIED', canJoinWaitlist: true }],
    [{ ...slot, state: 'UNAVAILABLE' }],
  ]) {
    const { h, reviews } = flow({ read: async () => rows });
    const { selection, handoff } = await h.flush();
    assert.equal(reviews.length, 0);
    assert.equal(selection.selected, '');
    assert.match(handoff.message, /no longer available/);
    h.unmount();
  }
});
test('manual edits before a response consume review intent; retries cannot reopen it', async () => {
  const read = deferred();
  const { h, reviews } = flow({ read: () => read.promise });
  let state = await h.flush();
  state.handoff.dismiss();
  state.selection.setSpecialty('SURGEON');
  state = await h.flush();
  read.resolve([{ ...slot, specialty: 'SURGEON' }]);
  await h.flush();
  state.selection.setSpecialty('DENTIST');
  await h.flush();
  assert.equal(reviews.length, 0);
  h.unmount();
});
test('legacy/notification links and replacement links retain explicit manual review', async () => {
  for (const options of [{ query: { ...target } }, { blocked: true }]) {
    const { h, reviews } = flow(options);
    await h.flush();
    assert.equal(reviews.length, 0);
    h.unmount();
  }
  const { h } = flow({
    query: { ...target },
    read: async () => [{ ...slot, state: 'OCCUPIED', canJoinWaitlist: true }],
  });
  let state = await h.flush();
  assert.equal(state.selection.selected, '');
  state.selection.setMode('WAITLIST');
  state = await h.flush();
  assert.equal(state.selection.selected, slot.startsAt);
  h.unmount();
});
test('failed checks can retry reads and open once; invalid, passed and unknown-specialty links never auto-open', async () => {
  let fail = true;
  const { h, reviews } = flow({
    read: async () => {
      if (fail) throw Error('offline');
      return [slot];
    },
  });
  let state = await h.flush();
  assert.match(state.handoff.message, /couldn’t verify/);
  assert.equal(reviews.length, 0);
  fail = false;
  state.selection.setRetry((n) => n + 1);
  await h.flush();
  assert.equal(reviews.length, 1);
  h.unmount();
  for (const query of [
    { review: '1', doctorId: 'invalid' },
    { ...target, review: '1', startsAt: '2000-01-03T01:00:00.000Z' },
    { ...target, review: '1', specialty: 'UNKNOWN' },
  ]) {
    const f = flow({ query });
    const state = await f.h.flush();
    assert.equal(f.reviews.length, 0);
    assert.match(state.handoff.message, /invalid|passed|unavailable/);
    f.h.unmount();
  }
});
test('changing route target rejects late responses and opens only the new verified target', async () => {
  const reads = [];
  const { h, router, reviews } = flow({
    read: (_target, date, signal) => {
      const read = { ...deferred(), date, signal };
      reads.push(read);
      return read.promise;
    },
  });
  await h.flush();
  const old = reads.at(-1);
  router.query = {
    ...target,
    review: '1',
    startsAt: '2035-01-02T01:00:00.000Z',
  };
  h.rerender();
  await h.flush();
  assert.equal(old.signal.aborted, true);
  old.resolve([slot]);
  await h.flush();
  assert.equal(reviews.length, 0);
  const next = { ...slot, startsAt: router.query.startsAt };
  reads.at(-1).resolve([next]);
  await h.flush();
  assert.deepEqual(reviews, [next]);
  h.unmount();
});
test('a new retry or changed timezone invalidates the prior read key immediately', () => {
  const base = { ...target, date: '2035-01-01', retry: 0, clinic };
  assert.notEqual(
    bookingSlotReadKey(base),
    bookingSlotReadKey({ ...base, retry: 1 }),
  );
  assert.notEqual(
    bookingSlotReadKey(base),
    bookingSlotReadKey({
      ...base,
      clinic: { ...clinic, clinicTimezone: 'UTC' },
    }),
  );
});
test('an explicit profile review intent on the same target requires a fresh read', async () => {
  const { h, router, reviews } = flow({ query: { ...target } });
  await h.flush();
  assert.equal(reviews.length, 0);
  router.query = { ...target, review: '1' };
  h.rerender();
  await h.flush();
  assert.equal(reviews.length, 1);
  h.unmount();
});
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const {
  BookingProgress,
  bookingOutcomeLabel,
} = require('../components/booking/BookingProgress.tsx');
test('progress uses waitlist wording before enrollment and reserves confirmed success for a confirmed appointment', () => {
  assert.equal(bookingOutcomeLabel(undefined, true), 'Waitlist joined');
  assert.equal(
    bookingOutcomeLabel({ kind: 'WAITLIST', record: { status: 'ACTIVE' } }),
    'Waitlist joined',
  );
  assert.equal(
    bookingOutcomeLabel({
      kind: 'APPOINTMENT',
      record: { status: 'CONFIRMED' },
    }),
    'Confirmed',
  );
  assert.equal(
    bookingOutcomeLabel({
      kind: 'APPOINTMENT',
      record: { status: 'CANCELED' },
    }),
    'Status checked',
  );
});
test('booking progress announces exactly one current step and does not label a waitlist confirmed', () => {
  for (const step of [0, 1, 2, 3]) {
    const html = renderToStaticMarkup(
      React.createElement(BookingProgress, { step }),
    );
    assert.equal((html.match(/aria-current="step"/g) || []).length, 1);
    assert.equal((html.match(/class="is-complete"/g) || []).length, step);
  }
  const html = renderToStaticMarkup(
    React.createElement(BookingProgress, {
      step: 3,
      outcome: 'Waitlist joined',
    }),
  );
  assert.match(html, /Waitlist joined/);
  assert.doesNotMatch(html, /Confirmed/);
});
