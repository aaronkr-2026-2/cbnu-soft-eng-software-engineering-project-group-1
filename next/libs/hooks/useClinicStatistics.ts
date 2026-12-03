import { useEffect, useRef, useState } from 'react';
import { clinicStatistics } from '../api/workspace';
import { BookingError } from '../api/booking';
import {
  sameStatisticsPeriod,
  statisticsPeriod,
  type StatisticsPreset,
} from '../clinic-statistics';
import type {
  ClinicStatistics,
  ClinicStatisticsInput,
} from '../../types/workspace';

export type StatisticsSelection = StatisticsPreset | ClinicStatisticsInput;

type RequestState = {
  selection: StatisticsSelection;
  period: ClinicStatisticsInput;
  data?: ClinicStatistics;
  loading: boolean;
  error?: string;
};

export function useClinicStatistics(
  selection: StatisticsSelection,
  profileZone: string,
  active: boolean,
  workspaceRefresh: number,
) {
  const [state, setState] = useState<RequestState>();
  const [revision, setRevision] = useState(0);
  const observedZone = useRef<{ profile: string; server: string } | undefined>(
    undefined,
  );

  function refresh() {
    setRevision((value) => value + 1);
  }

  useEffect(() => {
    if (!active) return;
    let controller: AbortController | undefined;
    function load() {
      controller?.abort();
      const zone =
        observedZone.current?.profile === profileZone
          ? observedZone.current.server
          : profileZone;
      const preset = typeof selection === 'string' ? selection : undefined;
      const requested =
        typeof selection === 'string'
          ? statisticsPeriod(selection, zone)
          : selection;
      if (!requested) return;

      const { signal } = (controller = new AbortController());
      let period = requested;
      setState((previous) => ({
        selection,
        period,
        loading: true,
        data:
          previous?.data && sameStatisticsPeriod(previous.data, period)
            ? previous.data
            : undefined,
      }));
      void (async () => {
        try {
          let data = await clinicStatistics(period, signal);
          if (signal.aborted) return;
          const corrected =
            preset &&
            statisticsPeriod(preset, data.clinicTimezone, new Date(data.asOf));
          if (preset && corrected && !sameStatisticsPeriod(period, corrected)) {
            period = corrected;
            setState({ selection, period, loading: true });
            data = await clinicStatistics(period, signal);
            if (signal.aborted) return;
            const current = statisticsPeriod(
              preset,
              data.clinicTimezone,
              new Date(data.asOf),
            );
            if (!current || !sameStatisticsPeriod(period, current))
              throw new BookingError(
                'The clinic period changed. Refresh to try again.',
              );
          }
          observedZone.current = {
            profile: profileZone,
            server: data.clinicTimezone,
          };
          setState({ selection, period, loading: false, data });
        } catch (error) {
          if (signal.aborted) return;
          const denied =
            error instanceof BookingError &&
            ['FORBIDDEN', 'UNAUTHENTICATED'].includes(error.code);
          setState((previous) => ({
            selection,
            period,
            loading: false,
            error:
              error instanceof BookingError
                ? error.message
                : 'Statistics are temporarily unavailable.',
            data:
              !denied &&
              previous?.data &&
              sameStatisticsPeriod(previous.data, period)
                ? previous.data
                : undefined,
          }));
        }
      })();
    }
    function onVisible() {
      if (!document.hidden) load();
    }
    document.addEventListener('visibilitychange', onVisible);
    load();
    return () => {
      controller?.abort();
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [active, profileZone, revision, selection, workspaceRefresh]);

  const zone =
    observedZone.current?.profile === profileZone
      ? observedZone.current.server
      : profileZone;
  const current = state?.selection === selection ? state : undefined;
  const period =
    current?.period ??
    (typeof selection === 'string'
      ? statisticsPeriod(selection, zone)
      : selection);
  return { state: current, period, zone, refresh };
}
