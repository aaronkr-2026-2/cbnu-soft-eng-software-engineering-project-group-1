import { useState } from 'react';

const roles = ['Patient', 'Doctor', 'Clinic'] as const;
type DemoRole = (typeof roles)[number];

const descriptions: Record<DemoRole, string> = {
  Patient: 'Book a visit and view your appointments.',
  Doctor: 'See scheduled visits in your calendar.',
  Clinic: 'Manage clinic visits and view appointment statistics.',
};

export function DemoWorkspace() {
  const [role, setRole] = useState<DemoRole>('Patient');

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
        <div className="demo-role-picker" role="group" aria-label="Demo role">
          {roles.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={role === name}
              onClick={() => setRole(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <section className="demo-role-view" aria-label="Selected role" aria-live="polite">
          <h2>{role} view</h2>
          <p>{descriptions[role]}</p>
          <p>Appointment tools are coming in a later step.</p>
        </section>
      </main>
    </div>
  );
}
