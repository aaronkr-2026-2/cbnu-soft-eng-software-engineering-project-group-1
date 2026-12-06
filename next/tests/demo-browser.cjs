// Run after yarn build. Set CHROME_BINARY to the local Chrome or Chromium executable.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { mkdtemp, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');

const seed = Date.parse('2026-01-31T14:59:00Z');
const expiresAt = seed + 60 * 60 * 1000;
const chrome =
  process.env.CHROME_BINARY ||
  (process.platform === 'darwin'
    ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    : 'chromium');

async function until(label, read) {
  const end = Date.now() + 10000;
  let cause;
  while (Date.now() < end) {
    try {
      const value = await read();
      if (value) return value;
    } catch (error) {
      cause = error;
    }
    await delay(70);
  }
  throw new Error(`Timed out waiting for ${label}`, { cause });
}

async function launch(file, args, address) {
  const child = spawn(file, args, {
    env: { PATH: process.env.PATH, NEXT_TELEMETRY_DISABLED: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  let failure;
  for (const stream of [child.stdout, child.stderr]) {
    stream.on('data', (chunk) => {
      output = (output + chunk).slice(-4000);
    });
  }
  child.on('error', (error) => {
    failure = error;
  });
  async function stop() {
    if (!child.pid || child.exitCode !== null || child.signalCode !== null)
      return;
    await new Promise((resolve) => {
      const timer = setTimeout(() => child.kill('SIGKILL'), 3000);
      child.once('exit', () => {
        clearTimeout(timer);
        resolve();
      });
      child.kill();
    });
  }
  try {
    const url = await until(file, () => address.exec(output)?.[1]);
    return { url, stop };
  } catch (error) {
    await stop();
    throw new Error(`Could not start ${file}\n${output}`, {
      cause: failure || error,
    });
  }
}

async function openBrowser(profile) {
  const browser = await launch(
    chrome,
    [
      '--headless',
      '--disable-gpu',
      '--disable-extensions',
      '--no-first-run',
      '--disable-background-networking',
      `--user-data-dir=${profile}`,
      '--remote-debugging-port=0',
      'about:blank',
    ],
    /DevTools listening on ws:\/\/(127\.0\.0\.1:\d+)/,
  );
  let socket;
  const close = async () => {
    socket?.close();
    await browser.stop();
  };
  try {
    const target = await until('Chrome page', async () => {
      const list = await fetch(`http://${browser.url}/json/list`).then(
        (result) => result.json(),
      );
      return list.find((entry) => entry.type === 'page');
    });
    socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.onopen = resolve;
      socket.onerror = reject;
    });
    const pending = new Map();
    const requests = [];
    const errors = [];
    let sequence = 0;
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      if (
        message &&
        typeof message === 'object' &&
        Number.isSafeInteger(message.id) &&
        pending.has(message.id)
      ) {
        const handler = pending.get(message.id);
        if (typeof handler === 'function') handler(message);
      }
      if (message.method === 'Network.requestWillBeSent')
        requests.push(message.params);
      if (message.method === 'Runtime.exceptionThrown')
        errors.push(message.params);
    };
    const cdp = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++sequence;
        const timeout = setTimeout(() => {
          pending.delete(id);
          reject(new Error(`Chrome timed out on ${method}`));
        }, 5000);
        pending.set(id, (reply) => {
          clearTimeout(timeout);
          pending.delete(id);
          if (reply.error) reject(new Error(JSON.stringify(reply.error)));
          else resolve(reply.result);
        });
        socket.send(JSON.stringify({ id, method, params }));
      });
    const evaluate = async (expression) => {
      const response = await cdp('Runtime.evaluate', {
        expression,
        returnByValue: true,
      });
      if (response.exceptionDetails)
        throw new Error(JSON.stringify(response.exceptionDetails));
      return response.result.value;
    };
    return { close, cdp, evaluate, requests, errors };
  } catch (error) {
    await close();
    throw error;
  }
}

async function walkthrough(url, profile, width) {
  const { cdp, evaluate, requests, errors, close } = await openBrowser(profile);
  const text = (value) =>
    until(value, () =>
      evaluate(`document.body.innerText.includes(${JSON.stringify(value)})`),
    );
  const action = (label, scope) =>
    `[...document.querySelectorAll(${JSON.stringify(scope)})]` +
    `.find(button => button.textContent.trim() === ${JSON.stringify(label)})`;
  const click = (label, scope = 'main button') =>
    evaluate(`${action(label, scope)}.click()`);
  const confirm = async (label) => {
    await text(`${label}?`);
    await click(label, '[role=dialog] button');
  };
  const visit = (id) => `[data-visit="${id}"]`;
  const status = (id, value) =>
    until(`${id} ${value}`, () =>
      evaluate(
        `document.querySelector(${JSON.stringify(visit(id))})?.innerText.includes(${JSON.stringify(value)})`,
      ),
    );
  async function press(key, code, windowsVirtualKeyCode) {
    for (const type of ['rawKeyDown', 'keyUp'])
      await cdp('Input.dispatchKeyEvent', {
        type,
        key,
        code,
        windowsVirtualKeyCode,
      });
  }
  try {
    await Promise.all([
      cdp('Page.enable'),
      cdp('Network.enable'),
      cdp('Runtime.enable'),
    ]);
    await cdp('Network.setBlockedURLs', {
      urls: ['*://*/api/*', '*://*/graphql*'],
    });
    await cdp('Emulation.setTimezoneOverride', {
      timezoneId: 'America/Los_Angeles',
    });
    await cdp('Emulation.setDeviceMetricsOverride', {
      width,
      height: 850,
      deviceScaleFactor: 1,
      mobile: width === 390,
    });
    await cdp('Page.addScriptToEvaluateOnNewDocument', {
      source: `Date.now = () => Number(sessionStorage.getItem('demo-test-clock') ?? ${seed});`,
    });
    await cdp('Page.navigate', { url: `${url}/demo` });
    await text('Patient view');
    await text('60:00');
    await click('Book');
    await confirm('Confirm booking');
    await text('Appointment booked.');
    const booked = await evaluate(
      `document.querySelector('[data-visit^="demo-booked-"]').dataset.visit`,
    );
    await status(booked, 'Confirmed');

    await evaluate(`${action('Patient', '.demo-role-picker button')}.focus()`);
    await press('Tab', 'Tab', 9);
    assert.equal(
      await evaluate('document.activeElement.textContent'),
      'Doctor',
    );
    await press(' ', 'Space', 32);
    await text('Doctor calendar');
    await status(booked, 'Confirmed');
    await click('Clinic');
    await text('Clinic calendar');
    await click('Cancel appointment', `${visit('demo-upcoming')} button`);
    await confirm('Cancel appointment');
    await status('demo-upcoming', 'Canceled');
    await evaluate(
      `document.querySelector(${JSON.stringify('button[aria-label="Previous month"]')}).click()`,
    );
    await text('January 2026');
    await click('Mark completed', `${visit('demo-awaiting-outcome')} button`);
    await confirm('Mark completed');
    await status('demo-awaiting-outcome', 'Completed');
    await click('Statistics');
    await text('6 total visits');
    assert.deepEqual(
      await evaluate(
        'Array.from(document.querySelectorAll(".statistics-cards dd"), node => Number(node.textContent))',
      ),
      [1, 2, 2, 1],
    );
    assert.deepEqual(
      await evaluate(
        'Array.from(document.querySelectorAll(".statistics-bars strong"), node => Number(node.textContent))',
      ),
      [0, 1, 2, 2, 1],
    );
    assert.deepEqual(
      await evaluate(
        'Array.from(document.querySelectorAll(".statistics-legend li span:last-child"), node => node.textContent)',
      ),
      ['40%', '40%', '20%'],
    );
    assert.equal(await evaluate('document.documentElement.scrollWidth'), width);

    await cdp('Page.reload');
    await text('Clinic calendar');
    await status('demo-upcoming', 'Canceled');
    await status(booked, 'Confirmed');
    await evaluate(
      `sessionStorage.setItem('demo-test-clock', ${JSON.stringify(seed + 61000)})`,
    );
    await text('58:59');
    await evaluate(
      `${action('Reset demo', '.demo-session-controls button')}.focus()`,
    );
    await press(' ', 'Space', 32);
    await confirm('Reset demo');
    await until('reset Patient heading', () =>
      evaluate('document.querySelector("#demo-role-title")?.textContent === "Patient view"'),
    );
    await text('58:59');
    assert.equal(
      await evaluate('document.querySelectorAll("[data-visit]").length'),
      5,
    );
    assert.equal(
      await evaluate(
        `!!document.querySelector(${JSON.stringify(visit(booked))})`,
      ),
      false,
    );
    await evaluate(
      `sessionStorage.setItem('demo-test-clock', ${JSON.stringify(expiresAt - 1)})`,
    );
    await text('0:01');
    await evaluate(
      `sessionStorage.setItem('demo-test-clock', ${JSON.stringify(expiresAt)})`,
    );
    await text('Demo expired');
    await cdp('Page.reload');
    await text('Demo expired');
    await click('Start a new demo');
    await text('Patient view');
    await text('60:00');

    assert.deepEqual(errors, []);
    assert.deepEqual(
      requests.filter(
        ({ type, request }) =>
          ['Fetch', 'XHR', 'WebSocket'].includes(type) ||
          /\/(api|graphql)(\/|$)/.test(new URL(request.url).pathname),
      ),
      [],
    );
    console.log(
      `PASS ${width}px: booking, calendars, clinic outcomes, statistics, reset, reload, expiry and zero API requests`,
    );
  } finally {
    await close();
  }
}

async function main() {
  assert.equal(typeof WebSocket, 'function', 'Run with Node.js 22 or later.');
  const temp = await mkdtemp(join(tmpdir(), 'medconnect-demo-acceptance-'));
  let next;
  try {
    next = await launch(
      process.execPath,
      [
        require.resolve('next/dist/bin/next'),
        'start',
        '-H',
        '127.0.0.1',
        '-p',
        '0',
      ],
      /Local:\s+(http:\/\/127\.0\.0\.1:\d+)/,
    );
    for (const width of [1280, 390])
      await walkthrough(next.url, join(temp, String(width)), width);
  } finally {
    await next?.stop();
    await rm(temp, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
