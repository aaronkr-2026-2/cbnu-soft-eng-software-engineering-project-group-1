import { useEffect, useState } from 'react';
import { publicMember } from '../api/booking';
import type { PublicMember } from '../api/public-members';
export function usePublicProfiles(ids: string[], retry = 0) {
  const idsKey = [...new Set(ids.filter(Boolean))].sort().join(',');
  const key = `${idsKey}:${retry}`;
  const [result, setResult] = useState<{
    key: string;
    profiles: Record<string, PublicMember>;
  }>();
  useEffect(() => {
    const controller = new AbortController();
    void Promise.allSettled(
      idsKey
        .split(',')
        .filter(Boolean)
        .map((id) => publicMember(id, controller.signal)),
    ).then((rows) => {
      if (controller.signal.aborted) return;
      const next: Record<string, PublicMember> = {};
      for (const row of rows)
        if (row.status === 'fulfilled') next[row.value._id] = row.value;
      setResult({ key, profiles: next });
    });
    return () => controller.abort();
  }, [key]);
  return result?.key === key ? result.profiles : {};
}
