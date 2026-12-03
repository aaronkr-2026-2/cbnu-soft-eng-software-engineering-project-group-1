import { useState, type CSSProperties } from 'react';
import { Alert, Button } from '@mui/material';
import { timeLabel } from '../../libs/booking';
import {
  statisticsPresets,
  validStatisticsPeriod,
} from '../../libs/clinic-statistics';
import {
  useClinicStatistics,
  type StatisticsSelection,
} from '../../libs/hooks/useClinicStatistics';
import type {
  ClinicStatistics as Statistics,
  ClinicStatisticsInput,
} from '../../types/workspace';

const emptyPeriod = { fromDate: '', toDate: '' };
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

export function ClinicStatistics({
  zone: profileZone,
  active,
  workspaceRefresh,
}: {
  zone: string;
  active: boolean;
  workspaceRefresh: number;
}) {
  const [selection, setSelection] = useState<StatisticsSelection>('month');
  const [draft, setDraft] = useState<ClinicStatisticsInput>();
  const [rangeError, setRangeError] = useState('');
  const { state, period, zone, refresh } = useClinicStatistics(
    selection,
    profileZone,
    active,
    workspaceRefresh,
  );
  const dates = draft ?? period ?? emptyPeriod;
  const data = state?.data;
  const loading = !!period && (state?.loading ?? true);

  function applyPeriod(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validStatisticsPeriod(dates)) {
      setRangeError('Choose a valid range of 1 to 31 clinic dates.');
      return;
    }
    setRangeError('');
    setDraft(undefined);
    setSelection({ ...dates });
  }

  return (
    <section
      hidden={!active}
      className="clinic-statistics"
      aria-labelledby="clinic-statistics-title"
    >
      <h2 id="clinic-statistics-title">Clinic statistics</h2>
      <div
        className="statistics-presets"
        role="group"
        aria-label="Date presets"
      >
        {statisticsPresets.map(([key, label]) => (
          <Button
            key={key}
            variant={selection === key ? 'contained' : 'outlined'}
            aria-pressed={selection === key}
            disabled={!zone}
            onClick={() => {
              setDraft(undefined);
              setRangeError('');
              if (selection === key) refresh();
              else setSelection(key);
            }}
          >
            {label}
          </Button>
        ))}
      </div>
      {!zone && (
        <p className="care-meta">
          Enter a custom range to look up your clinic’s reporting timezone.
        </p>
      )}
      <form className="statistics-range" onSubmit={applyPeriod} noValidate>
        {(
          [
            ['fromDate', 'Start date'],
            ['toDate', 'End date'],
          ] as const
        ).map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              type="date"
              value={dates[key]}
              min="1000-01-01"
              max="9999-12-31"
              aria-invalid={!!rangeError}
              aria-describedby={
                rangeError ? 'statistics-range-error' : undefined
              }
              onChange={(event) => {
                setDraft({ ...dates, [key]: event.target.value });
                setRangeError('');
              }}
            />
          </label>
        ))}
        <Button type="submit" variant="outlined">
          Apply
        </Button>
        <Button onClick={refresh} disabled={!period}>
          Refresh statistics
        </Button>
      </form>
      {rangeError && (
        <p id="statistics-range-error" role="alert">
          {rangeError}
        </p>
      )}
      <p role="status" className="care-meta">
        {loading
          ? data
            ? 'Refreshing statistics…'
            : 'Loading statistics…'
          : data
            ? `Updated ${timeLabel(data.asOf, data.clinicTimezone)} · ${data.clinicTimezone}`
            : ''}
      </p>
      {state?.error && (
        <Alert
          severity="warning"
          action={<Button onClick={refresh}>Retry</Button>}
        >
          {state.error}
          {data && ' Showing the previous results for this period.'}
        </Alert>
      )}
      {data && <StatisticsReport data={data} />}
    </section>
  );
}

function StatisticsReport({ data }: { data: Statistics }) {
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
          <p className="care-meta">{numbers.format(data.total)} total visits</p>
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
          ? `${numbers.format(recorded)} visits with a recorded outcome`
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
        {numbers.format(data.total - recorded)} visits without a recorded
        outcome
      </p>
    </section>
  );
}
