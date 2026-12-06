const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const compile = (module, filename) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        esModuleInterop: true,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText,
    filename,
  );
require.extensions['.ts'] = compile;
require.extensions['.tsx'] = compile;
const React = require('react');
const { renderToString } = require('react-dom/server');
const {
  RouterContext,
} = require('next/dist/shared/lib/router-context.shared-runtime');
const {
  MemberProfilePage,
  ClinicAvailability,
} = require('../components/profiles/MemberProfilePage.tsx');
const { DoctorCard } = require('../components/doctors/DoctorCard.tsx');
const { ClinicCard } = require('../components/clinics/ClinicCard.tsx');
const id = '0123456789abcdef01234567';
const clinicId = '123456789abcdef012345678';
const member = {
  _id: id,
  memberNick: 'clinician',
  memberFullName: 'Alex Smith',
  clinicId,
};

test('directory cards link their content to profiles and keep booking separate', () => {
  const doctor = renderToString(
    React.createElement(DoctorCard, { doctor: member }),
  );
  const clinic = renderToString(
    React.createElement(ClinicCard, { clinic: member }),
  );
  assert.match(doctor, new RegExp(`href="/doctors/${id}"`));
  assert.match(doctor, /href="\/book\?/);
  assert.match(clinic, new RegExp(`href="/clinics/${id}"`));
  for (const html of [doctor, clinic]) {
    assert.match(html, /No patient ratings yet; five-star rating scale/);
    assert.doesNotMatch(html, /<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<a\b/);
  }
});

test('dynamic profile routes render an honest loading shell during server rendering', () => {
  const router = {
    isReady: false,
    query: {},
    pathname: '/doctors/[id]',
    asPath: `/doctors/${id}`,
    events: { on() {}, off() {} },
    prefetch: async () => {},
    push: async () => true,
  };
  for (const kind of ['doctors', 'clinics']) {
    const html = renderToString(
      React.createElement(
        RouterContext.Provider,
        { value: router },
        React.createElement(MemberProfilePage, { kind }),
      ),
    );
    assert.match(
      html,
      /Loading <!-- --> (doctor|clinic)<!-- --> profile|Loading <!-- -->(doctor|clinic)<!-- --> profile/,
    );
    assert.match(html, new RegExp(`href="/${kind}"`));
    assert.doesNotMatch(html, /Meet the doctors|Book an appointment/);
  }
});

test('clinic availability identifies the selected doctor and lists the clinic team', () => {
  const doctors = [
    member,
    { ...member, _id: clinicId, memberFullName: 'Jamie Lee' },
  ];
  const html = renderToString(
    React.createElement(ClinicAvailability, {
      clinic: { ...member, clinicTimezone: null },
      doctors,
    }),
  );
  assert.match(
    html,
    /<label for="clinic-availability-doctor">Choose a doctor<\/label>/,
  );
  assert.match(
    html,
    new RegExp(`<option value="${id}" selected="">Alex Smith<\/option>`),
  );
  assert.match(html, /Jamie Lee/);
  assert.match(html, /Booking availability is not listed/);
});
