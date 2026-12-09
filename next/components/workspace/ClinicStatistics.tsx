import { useState } from 'react';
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
import type { ClinicStatisticsInput } from '../../types/workspace';
import { StatisticsReport } from './StatisticsReport';

const emptyPeriod = { fromDate: '', toDate: '' };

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
