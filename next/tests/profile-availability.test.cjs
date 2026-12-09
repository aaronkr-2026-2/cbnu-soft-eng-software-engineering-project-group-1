const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { createHookHarness, deferred } = require('./helpers/hook-harness.cjs');
const { monthRange, bookableDays } = require('../libs/profile-availability.ts');
const { availableSlots } = require('../libs/api/booking.ts');
const {
  profileDraft,
  prepareProfileUpdate,
} = require('../libs/profile-form.ts');
const originalFetch = global.fetch;
afterEach(() => {
  global.fetch = originalFetch;
});
const clinicId = 'a'.repeat(24),
  doctorId = 'b'.repeat(24);
const target = { clinicId, doctorId, specialty: 'DENTIST' };
const slot = {
  ...target,
  state: 'AVAILABLE',
  startsAt: '2035-02-01T00:00:00Z',
  endsAt: '2035-02-01T00:30:00Z',
  clinicTimezone: 'Asia/Seoul',
};
test('month reads stay within 31 inclusive dates and clip past dates, including leap years', () => {
  assert.deepEqual(monthRange('2036-02', '2036-02-17'), {
    fromDate: '2036-02-17',
    toDate: '2036-02-29',
  });
  assert.deepEqual(monthRange('2035-01', '2034-12-31'), {
    fromDate: '2035-01-01',
    toDate: '2035-01-31',
  });
});
test('only future AVAILABLE slots enable a clinic-local date; full, held and expired dates remain disabled', () => {
  const rows = [
    slot,
    { ...slot, startsAt: '2035-01-31T15:30:00Z' },
    { ...slot, startsAt: '2035-02-02T00:00:00Z', state: 'OCCUPIED' },
    { ...slot, startsAt: '2035-02-03T00:00:00Z', state: 'UNAVAILABLE' },
    { ...slot, startsAt: '2035-01-01T00:00:00Z' },
  ];
  const dates = bookableDays(
    rows,
    'Asia/Seoul',
    Date.parse('2035-01-30T00:00:00Z'),
  );
  assert.deepEqual([...dates.keys()], ['2035-02-01']);
  assert.deepEqual(
    dates.get('2035-02-01').map((s) => s.startsAt),
    ['2035-01-31T15:30:00Z', '2035-02-01T00:00:00Z'],
  );
});
test('month transport uses range without authentication and retains single-day compatibility', async () => {
  process.env.NEXT_PUBLIC_GRAPHQL_URL = 'http://api.example.test/graphql';
  const inputs = [];
  global.fetch = async (_url, options) => {
    inputs.push(JSON.parse(options.body).variables.input);
    assert.equal(options.headers.Authorization, undefined);
    return {
      ok: true,
      json: async () => ({ data: { getAvailableSlots: [] } }),
    };
  };
  await availableSlots(
    target,
    '2035-02-01',
    new AbortController().signal,
    '2035-02-28',
  );
  await availableSlots(target, '2035-02-02', new AbortController().signal);
  assert.deepEqual(inputs, [
    { ...target, fromDate: '2035-02-01', toDate: '2035-02-28' },
    { ...target, fromDate: '2035-02-02', toDate: '2035-02-02' },
  ]);
});
test('month and specialty changes abort obsolete reads, suppress stale availability, and retry failures', async () => {
  const reads = [];
  const h = createHookHarness(
    {
      '../api/booking': {
        availableSlots: (_target, _date, signal) => {
          const read = { ...deferred(), signal };
          reads.push(read);
          return read.promise;
        },
      },
    },
    'libs/hooks',
  );
  const { useProfileAvailability } = h.load('useProfileAvailability');
  let month = '2035-02',
    specialty = 'DENTIST';
  h.mount(() =>
    useProfileAvailability(clinicId, doctorId, specialty, month, '2035-02-01'),
  );
  await h.flush();
  const old = reads[0];
  month = '2035-03';
  h.rerender();
  let state = await h.flush();
  assert.equal(old.signal.aborted, true);
  assert.equal(state.loading, true);
  reads[1].resolve([slot]);
  state = await h.flush();
  assert.equal(state.slots.length, 1);
  old.resolve([]);
  state = await h.flush();
  assert.equal(state.slots.length, 1);
  specialty = 'CARDIOLOGIST';
  h.rerender();
  await h.flush();
  reads[2].reject(new Error('outage'));
  state = await h.flush();
  assert.match(state.error, /load availability/);
  assert.deepEqual(state.slots, []);
  state.refresh();
  await h.flush();
  reads[3].resolve([]);
  state = await h.flush();
  assert.equal(state.error, '');
  h.unmount();
  assert.equal(reads[3].signal.aborted, true);
});
test('doctor background saves normalized arrays and allows clearing years; patient drafts never send doctor fields', () => {
  const doctor = {
    memberType: 'DOCTOR',
    memberNick: 'doctor1',
    canChangePassword: false,
    doctorExperienceYears: 8,
  };
  const draft = {
    ...profileDraft(doctor),
    doctorEducation: ' Degree ',
    doctorLanguages: ' Korean, English ',
    doctorExperienceYears: '',
  };
  assert.deepEqual(prepareProfileUpdate(doctor, draft), {
    input: {
      doctorEducation: 'Degree',
      doctorLanguages: ['Korean', 'English'],
      doctorExperienceYears: null,
    },
    errors: {},
  });
  assert.ok(
    prepareProfileUpdate(doctor, {
      ...draft,
      doctorLanguages: 'English, english',
    }).errors.doctorLanguages,
  );
  assert.ok(
    prepareProfileUpdate(doctor, { ...draft, doctorExperienceYears: '1.5' })
      .errors.doctorExperienceYears,
  );
  const patient = { ...doctor, memberType: 'USER' };
  assert.deepEqual(prepareProfileUpdate(patient, draft).input, {});
});
