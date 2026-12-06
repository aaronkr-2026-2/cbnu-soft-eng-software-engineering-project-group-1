import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import {
  demoClinic,
  demoDoctor,
  demoPatient,
  demoRoles,
  type DemoRole,
} from '../../libs/demo/fixtures';
import type { DemoCommand, DemoIdentity } from '../../libs/demo/session';
import { useDemoSession } from '../../libs/demo/use-demo-session';

const profiles: Record<DemoRole, { name: string; description: string }> = {
  Patient: {
    name: demoPatient.name,
    description: 'Book a visit and view your appointments.',
  },
  Doctor: {
    name: demoDoctor.name,
    description: 'See scheduled visits in your calendar.',
  },
  Clinic: {
    name: demoClinic.name,
    description: 'Manage clinic visits and view appointment statistics.',
  },
};

export function DemoWorkspace() {
  const { session, expired, remainingSeconds, storageError, run } = useDemoSession();
  const [busy, setBusy] = useState(false);
  const [reset, setReset] = useState<DemoIdentity | null>(null);
  const profile = session && profiles[session.role];
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = String(remainingSeconds % 60).padStart(2, '0');

  async function submit(command: DemoCommand) {
    if (busy) return;
    setBusy(true);
    await run(command);
    setBusy(false);
  }

  return (
    <div className="demo-workspace">
      <header className="demo-header">
        <strong>MedConnect</strong>
        <a href="/auth">Exit demo</a>
      </header>
      <main className="demo-main">
        <p className="demo-label">Demo mode</p>
        <h1>MedConnect demo</h1>
        <p className="demo-description">
          Explore the appointment journey as a fictional patient, doctor, or clinic.
        </p>
        {storageError && (
          <div className="demo-storage-error" role="alert">
            <p>Couldn’t save or load the demo. Check that site storage is allowed and try again.</p>
            <button
              className="demo-button"
              type="button"
              disabled={busy}
              onClick={() => void submit({ type: 'load' })}
            >
              Retry storage
            </button>
          </div>
        )}
        {session && profile ? (
          <>
            <div className="demo-session-controls">
              <p>
                Time left <strong role="timer">{minutes}:{seconds}</strong>
              </p>
              <button
                className="demo-button"
                type="button"
                disabled={busy}
                onClick={() => setReset({ id: session.id, generation: session.generation })}
              >
                Reset demo
              </button>
            </div>
            <div className="demo-role-picker" role="group" aria-label="Demo role">
              {demoRoles.map((role) => (
                <button
                  className="demo-button"
                  key={role}
                  type="button"
                  aria-pressed={session.role === role}
                  aria-disabled={busy}
                  onClick={() => void submit({ type: 'switch-role', expected: session, role })}
                >
                  {role}
                </button>
              ))}
            </div>
            <section className="demo-role-view" aria-label="Selected role" aria-live="polite">
              <h2>{session.role} view</h2>
              <p>
                <strong>{profile.name}</strong>
                {session.role !== 'Clinic' && ` · ${demoClinic.name}`}
              </p>
              <p>{profile.description}</p>
              <p>Appointment tools are coming in a later step.</p>
            </section>
            <Dialog
              open={reset?.id === session.id}
              onClose={() => {
                if (!busy) setReset(null);
              }}
              aria-labelledby="demo-reset-title"
              aria-describedby="demo-reset-description"
            >
              <DialogTitle id="demo-reset-title">Reset demo?</DialogTitle>
              <DialogContent>
                <DialogContentText id="demo-reset-description">
                  This discards your demo changes and returns to the Patient view.
                  The session will still end at its original time.
                </DialogContentText>
              </DialogContent>
              <DialogActions>
                <Button autoFocus disabled={busy} onClick={() => setReset(null)}>
                  Keep demo
                </Button>
                <Button
                  variant="contained"
                  disabled={busy}
                  onClick={async () => {
                    if (!reset) return;
                    await submit({ type: 'reset', expected: reset });
                    setReset(null);
                  }}
                >
                  Reset demo
                </Button>
              </DialogActions>
            </Dialog>
          </>
        ) : expired ? (
          <section className="demo-role-view" aria-labelledby="demo-expired-title">
            <h2 id="demo-expired-title">Demo expired</h2>
            <p>Start a new session to reset the workspace and get another 60 minutes.</p>
            <button
              className="demo-button"
              type="button"
              disabled={busy}
              onClick={() => void submit({ type: 'start' })}
            >
              Start a new demo
            </button>
          </section>
        ) : !storageError && (
          <p role="status">Opening demo workspace…</p>
        )}
      </main>
    </div>
  );
}
