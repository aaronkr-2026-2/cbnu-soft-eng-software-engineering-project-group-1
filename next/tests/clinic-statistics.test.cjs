const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { createHookHarness, deferred } = require('./helpers/hook-harness.cjs');
const { BookingError } = require('../libs/api/booking.ts');
const {
  statisticsPeriod,
  validStatisticsPeriod,
} = require('../libs/clinic-statistics.ts');

const time = '2026-12-03T03:00:00.000Z';
const period = { fromDate: '2026-12-01', toDate: '2026-12-31' };
const earlier = { fromDate: '2026-11-01', toDate: '2026-11-30' };
const counts = {
  total: 10,
  pending: 1,
  confirmed: 4,
  upcoming: 2,
  inProgress: 1,
  awaitingOutcome: 1,
  canceled: 1,
  completed: 3,
  noShow: 1,
};
const result = (dates, clinicTimezone = 'Asia/Seoul') => ({
  ...dates,
  ...counts,
  clinicTimezone,
  asOf: time,
});

test('presets use clinic dates and validate inclusive, real calendar dates', () => {
  const instant = new Date('2026-02-28T16:00:00.000Z');
  assert.deepEqual(statisticsPeriod('month', 'Asia/Seoul', instant), {
    fromDate: '2026-03-01',
    toDate: '2026-03-31',
  });
  assert.deepEqual(statisticsPeriod('today', 'UTC', instant), {
    fromDate: '2026-02-28',
    toDate: '2026-02-28',
  });
  assert.deepEqual(statisticsPeriod('next-week', 'UTC', instant), {
    fromDate: '2026-02-28',
    toDate: '2026-03-06',
  });
  assert.equal(validStatisticsPeriod(period), true);
  for (const [fromDate, toDate] of [
    ['2026-12-01', '2027-01-01'],
    ['2026-12-31', '2026-12-01'],
    ['2026-02-29', '2026-03-01'],
    ['0999-12-01', '0999-12-01'],
  ])
    assert.equal(validStatisticsPeriod({ fromDate, toDate }), false);
});

function statisticsHook(t, overrides = {}) {
  const requests = [];
  const original = global.document;
  const document = new EventTarget();
  document.hidden = false;
  global.document = document;
  const harness = createHookHarness(
    {
      '../api/workspace': {
        clinicStatistics: (dates, signal) => {
          const read = deferred();
          requests.push({ dates, signal, ...read });
          return read.promise;
        },
      },
    },
    'libs/hooks',
  );
  const hook = harness.load('useClinicStatistics').useClinicStatistics;
  const props = {
    selection: period,
    zone: 'Asia/Seoul',
    active: false,
    refresh: 0,
    ...overrides,
  };
  harness.mount(() =>
    hook(props.selection, props.zone, props.active, props.refresh),
  );
  t.after(() => {
    harness.unmount();
    global.document = original;
  });
  const update = async (changes) => {
    Object.assign(props, changes);
    harness.rerender();
    return harness.flush();
  };
  return { document, harness, requests, update };
}

test('statistics loads on entry, aborts an old period and refreshes on return', async (t) => {
  const { document, harness, requests, update } = statisticsHook(t);
  await harness.flush();
  assert.equal(requests.length, 0);
  await update({ active: true });
  await update({ selection: earlier });
  assert.equal(requests[0].signal.aborted, true);
  requests[1].resolve(result(earlier));
  requests[0].resolve(result(period));
  assert.deepEqual((await harness.flush()).state.data, result(earlier));
  document.hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(requests.length, 2);
  document.hidden = false;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.deepEqual(requests[2].dates, earlier);
  await update({ active: false });
  assert.equal(requests[2].signal.aborted, true);
  await update({ active: true });
  assert.deepEqual(requests[3].dates, earlier);
});

test('statistics retains a failed same-period refresh and clears access-denied data', async (t) => {
  const { harness, requests, update } = statisticsHook(t, { active: true });
  await harness.flush();
  requests[0].resolve(result(period));
  assert.deepEqual((await harness.flush()).state.data, result(period));
  await update({ refresh: 1 });
  requests[1].reject(new BookingError('Unavailable', 'SERVICE_UNAVAILABLE'));
  const stale = (await harness.flush()).state;
  assert.deepEqual(stale.data, result(period));
  assert.equal(stale.error, 'Unavailable');
  (await harness.flush()).refresh();
  await harness.flush();
  requests[2].reject(new BookingError('Forbidden', 'FORBIDDEN'));
  assert.equal((await harness.flush()).state.data, undefined);
});

test('a preset reloads against the response timezone and server clock', async (t) => {
  const { harness, requests } = statisticsHook(t, {
    selection: 'today',
    active: true,
    zone: 'Asia/Seoul',
  });
  await harness.flush();
  const asOf = `${requests[0].dates.fromDate}T02:00:00.000Z`;
  requests[0].resolve({
    ...result(requests[0].dates, 'Pacific/Honolulu'),
    asOf,
  });
  const loading = (await harness.flush()).state;
  const corrected = statisticsPeriod(
    'today',
    'Pacific/Honolulu',
    new Date(asOf),
  );
  assert.deepEqual(requests[1].dates, corrected);
  assert.equal(loading.data, undefined);
  requests[1].resolve({ ...result(corrected, 'Pacific/Honolulu'), asOf });
  assert.equal(
    (await harness.flush()).state.data.clinicTimezone,
    'Pacific/Honolulu',
  );
});

test('outcomes chart renders recorded counts and percentages, plus unresolved visits', () => {
  function render(data) {
    const harness = createHookHarness(
      {
        '../../libs/hooks/useClinicStatistics': {
          useClinicStatistics: () => ({
            state: { data },
            period,
            zone: 'Asia/Seoul',
          }),
        },
      },
      'components/workspace',
    );
    const { ClinicStatistics } = harness.load('ClinicStatistics');
    return renderToStaticMarkup(
      React.createElement(ClinicStatistics, {
        active: true,
        zone: 'Asia/Seoul',
      }),
    );
  }
  const markup = render(result(period));
  assert.match(markup, /5 visits with a recorded outcome/);
  assert.match(markup, /5 visits without a recorded outcome/);
  assert.match(markup, /Completed<\/span><strong>3<\/strong><span>60%/);
  assert.match(markup, /Canceled<\/span><strong>1<\/strong><span>20%/);
  assert.match(markup, /class="statistics-donut"[^>]+aria-hidden="true"/);
  const unresolved = render({
    ...result(period),
    total: 5,
    completed: 0,
    canceled: 0,
    noShow: 0,
  });
  assert.match(unresolved, /No visits with a recorded outcome yet/);
  assert.match(unresolved, /5 visits without a recorded outcome/);
  assert.doesNotMatch(unresolved, /class="statistics-donut"|<span>0%/);
});
