import { useEffect, useState } from 'react';
import { availableSlots } from '../api/booking';
import { monthRange } from '../profile-availability';
import type { Slot } from '../../types/booking';

export function useProfileAvailability(
  clinicId: string,
  doctorId: string,
  specialty: string,
  month: string,
  minimum: string,
) {
  const [retry, setRetry] = useState(0);
  const key = [clinicId, doctorId, specialty, month, minimum, retry].join(':');
  const [result, setResult] = useState<{
    key: string;
    slots: Slot[];
    error: string;
  }>();
  useEffect(() => {
    const controller = new AbortController();
    setResult(undefined);
    if (!clinicId || !doctorId || !specialty) return () => controller.abort();
    const range = monthRange(month, minimum);
    if (range.fromDate > range.toDate) {
      setResult({ key, slots: [], error: '' });
      return () => controller.abort();
    }
    void availableSlots(
      { clinicId, doctorId, specialty },
      range.fromDate,
      controller.signal,
      range.toDate,
    )
      .then((slots) => {
        if (!controller.signal.aborted) setResult({ key, slots, error: '' });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setResult({
            key,
            slots: [],
            error: 'We couldn’t load availability. Try again.',
          });
      });
    return () => controller.abort();
  }, [key, retry]);
  const current = result?.key === key ? result : undefined;
  return {
    slots: current?.slots || [],
    error: current?.error || '',
    loading: !current,
    refresh: () => setRetry((value) => value + 1),
  };
}
