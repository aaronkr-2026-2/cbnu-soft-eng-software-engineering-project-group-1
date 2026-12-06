import { demoFixtures, type DemoRole } from './fixtures';

const databaseName = 'medconnect-browser-demo';
const storeName = 'workspace';
const workspaceKey = 'current';
const lifetimeMs = 60 * 60 * 1000;
export const demoChannelName = 'medconnect-browser-demo';

export type DemoIdentity = { id: string; generation: number };

export type DemoSession = DemoIdentity & {
  kind: 'active';
  seed: number;
  expiresAt: number;
  role: DemoRole;
} & ReturnType<typeof demoFixtures>;

type ExpiredDemo = { kind: 'expired' };
export type DemoSnapshot = DemoSession | ExpiredDemo;
export type DemoCommand =
  | { type: 'load' | 'start' }
  | { type: 'reset'; expected: DemoIdentity }
  | { type: 'switch-role'; expected: DemoIdentity; role: DemoRole };

function createSession(now: number): DemoSession {
  return {
    kind: 'active',
    id: Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),
    generation: 0,
    seed: now,
    expiresAt: now + lifetimeMs,
    role: 'Patient',
    ...demoFixtures(now),
  };
}

function applyCommand(
  stored: DemoSnapshot | undefined,
  command: DemoCommand,
  now: number,
): DemoSnapshot {
  if (!stored || (stored.kind === 'active' && now >= stored.expiresAt)) {
    // Keep only the expired marker so reopening the page still requires an
    // explicit start after the prior workspace data has been discarded.
    return (!stored && command.type === 'load') || command.type === 'start'
      ? createSession(now)
      : { kind: 'expired' };
  }
  if (stored.kind === 'expired') {
    return command.type === 'start' ? createSession(now) : stored;
  }
  if (
    !('expected' in command) ||
    command.expected.id !== stored.id ||
    command.expected.generation !== stored.generation
  ) {
    return stored;
  }
  if (command.type === 'reset') {
    return {
      ...stored,
      ...demoFixtures(stored.seed),
      generation: stored.generation + 1,
      role: 'Patient',
    };
  }
  return command.role === stored.role ? stored : { ...stored, role: command.role };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    let blocked = false;
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onblocked = () => {
      blocked = true;
      reject(new Error('Demo database upgrade is blocked.'));
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      if (blocked) database.close();
      else resolve(database);
    };
  });
}

type DemoCommit = { snapshot: DemoSnapshot; changed: boolean };

export async function commitDemo(command: DemoCommand): Promise<DemoCommit> {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      let result: DemoCommit;
      let failure: unknown;
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () =>
        reject(failure ?? transaction.error ?? new Error('Demo storage transaction aborted.'));
      const request = store.get(workspaceKey);
      request.onsuccess = () => {
        try {
          const stored: DemoSnapshot | undefined = request.result;
          const snapshot = applyCommand(stored, command, Date.now());
          const changed = snapshot !== stored;
          if (changed) store.put(snapshot, workspaceKey);
          result = { snapshot, changed };
        } catch (error) {
          failure = error;
          transaction.abort();
        }
      };
    });
  } finally {
    database.close();
  }
}
