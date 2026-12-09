import type { CSSProperties } from 'react';
import type { ClinicStatistics as Statistics } from '../../types/workspace';

const numbers = new Intl.NumberFormat('en');
const percentage = new Intl.NumberFormat('en', {
  style: 'percent',
  maximumFractionDigits: 1,
});

const primaryMetrics = [
  ['upcoming', 'Upcoming'],
  ['canceled', 'Canceled'],
  ['completed', 'Completed'],
  ['noShow', 'No-shows'],
] as const;

const statuses = [
  ['pending', 'Pending'],
  ['confirmed', 'Confirmed'],
  ['canceled', 'Canceled'],
  ['completed', 'Completed'],
  ['noShow', 'No-show'],
] as const;

const outcomes = [
  ['completed', 'Completed'],
  ['canceled', 'Canceled'],
  ['noShow', 'No-show'],
] as const;

export function StatisticsReport({ data }: { data: Statistics }) {
  const largestCount = Math.max(1, ...statuses.map(([key]) => data[key]));
  return (
    <div className="statistics-report">
      <p className="care-meta">
        Scheduled visits · <time dateTime={data.fromDate}>{data.fromDate}</time>
        {data.toDate !== data.fromDate && (
          <>
            {' '}
            to <time dateTime={data.toDate}>{data.toDate}</time>
          </>
        )}
        {' · '}
        {data.clinicTimezone}
      </p>
      {data.total === 0 && <p>No visits were scheduled in this period.</p>}
      <dl className="statistics-cards">
        {primaryMetrics.map(([key, label]) => (
          <div key={key} className={`statistics-card statistics--${key}`}>
            <dt>{label}</dt>
            <dd>{numbers.format(data[key])}</dd>
          </div>
        ))}
      </dl>
      <p className="care-meta">
        Canceled visits are counted by their scheduled date.
      </p>
      <div className="statistics-panels">
        <section
          className="statistics-panel"
          aria-labelledby="statistics-status-title"
        >
          <h3 id="statistics-status-title">Appointment status</h3>
          <p className="care-meta">
            {numbers.format(data.total)} total{' '}
            {data.total === 1 ? 'visit' : 'visits'}
          </p>
          <ul className="statistics-bars">
            {statuses.map(([key, label]) => (
              <li key={key} className={`statistics--${key}`}>
                <span>{label}</span>
                <span className="statistics-track" aria-hidden="true">
                  <span
                    style={{ width: `${(100 * data[key]) / largestCount}%` }}
                  />
                </span>
                <strong>{numbers.format(data[key])}</strong>
              </li>
            ))}
          </ul>
          <dl
            className="statistics-confirmed"
            aria-label="Confirmed visit breakdown"
          >
            {(
              [
                ['upcoming', 'Upcoming'],
                ['inProgress', 'In progress'],
                ['awaitingOutcome', 'Awaiting outcome'],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{numbers.format(data[key])}</dd>
              </div>
            ))}
          </dl>
        </section>
        <VisitOutcomes data={data} />
      </div>
    </div>
  );
}

function VisitOutcomes({ data }: { data: Statistics }) {
  const recorded = data.completed + data.canceled + data.noShow;
  const outstanding = data.total - recorded;
  const completedEnd = recorded ? (100 * data.completed) / recorded : 0;
  const canceledEnd = recorded
    ? (100 * (data.completed + data.canceled)) / recorded
    : 0;
  const style = {
    '--completed-end': `${completedEnd}%`,
    '--canceled-end': `${canceledEnd}%`,
  } as CSSProperties;
  return (
    <section
      className="statistics-panel"
      aria-labelledby="statistics-outcomes-title"
    >
      <h3 id="statistics-outcomes-title">Visit outcomes</h3>
      <p className="care-meta">
        {recorded
          ? `${numbers.format(recorded)} ${recorded === 1 ? 'visit' : 'visits'} with a recorded outcome`
          : 'No visits with a recorded outcome yet.'}
      </p>
      <div className="statistics-outcomes">
        {recorded > 0 && (
          <div className="statistics-donut" style={style} aria-hidden="true" />
        )}
        <ul className="statistics-legend">
          {outcomes.map(([key, label]) => (
            <li key={key} className={`statistics--${key}`}>
              <span>{label}</span>
              <strong>{numbers.format(data[key])}</strong>
              {recorded > 0 && (
                <span>{percentage.format(data[key] / recorded)}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
      <p className="care-meta">
        {numbers.format(outstanding)} {outstanding === 1 ? 'visit' : 'visits'}{' '}
        without a recorded outcome
      </p>
    </section>
  );
}
