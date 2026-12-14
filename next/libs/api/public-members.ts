import { print } from 'graphql';
import {
  GET_MEMBER,
  GET_DOCTORS,
  GET_CLINIC_DOCTORS,
} from '../../apollo/user/query';
import { displayUsername } from '../username';

export interface PublicMember {
  _id: string;
  clinicId?: string | null;
  memberType?: string;
  doctorClinicStatus?: string;
  memberStatus?: string;
  memberNick: string;
  memberFullName?: string | null;
  location?: string | null;
  memberImage?: string | null;
  memberAddress?: string | null;
  memberDesc?: string | null;
  clinicName?: string | null;
  clinicTimezone?: string | null;
  doctorSpecializations?: string[] | null;
  doctorEducation?: string | null;
  doctorLanguages?: string[] | null;
  doctorExperienceYears?: number | null;
}
export function memberName(member: PublicMember) {
  return (
    member.clinicName || member.memberFullName || displayUsername(member.memberNick)
  );
}
// Public discovery only. The API lists at most 100 approved doctors. Clinics
// are resolved from that list. Explicit clinic doctor reads use the public
// clinic-specific endpoint, capped at 100 doctors in that clinic.
export async function fetchMembers(
  clinicId: string | undefined,
  signal: AbortSignal,
  directory: 'clinics' | 'doctors' = 'clinics',
): Promise<PublicMember[]> {
  const endpoint = process.env.NEXT_PUBLIC_GRAPHQL_URL?.trim();
  if (!endpoint)
    throw new Error(
      'Directory information is temporarily unavailable. Please try again later.',
    );
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal.addEventListener('abort', abort, { once: true });
  if (signal.aborted) abort();
  const timeout = setTimeout(abort, 10000);
  async function read(query: string, variables: object) {
    const response = await fetch(endpoint!, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      cache: 'no-store',
      signal: controller.signal,
      body: JSON.stringify({ query, variables }),
    });
    if (!response.ok) throw new Error('HTTP error');
    const result = await response.json();
    if (result.errors?.length || !result.data) throw new Error('GraphQL error');
    return result.data;
  }
  try {
    const result = clinicId
      ? await read(print(GET_CLINIC_DOCTORS), { clinicId })
      : await read(print(GET_DOCTORS), {});
    const rows = clinicId ? result.getClinicDoctors : result.getDoctors;
    if (!Array.isArray(rows)) throw new Error('Invalid directory');
    const doctors: PublicMember[] = rows.filter(
      (row: PublicMember) =>
        row &&
        typeof row._id === 'string' &&
        typeof row.memberNick === 'string',
    );
    if (clinicId) return doctors.filter((row) => row.clinicId === clinicId);
    if (directory === 'doctors') return doctors;
    const ids = [
      ...new Set(
        doctors
          .map((row) => row.clinicId)
          .filter(
            (id): id is string =>
              typeof id === 'string' && /^[a-f\d]{24}$/i.test(id),
          ),
      ),
    ];
    const clinics: PublicMember[] = [];
    // Bound fan-out rather than opening 100 simultaneous requests.
    for (let start = 0; start < ids.length; start += 8) {
      const batch = await Promise.all(
        ids.slice(start, start + 8).map(async (id) => {
          const value = (await read(print(GET_MEMBER), { id }))
            .getMember as PublicMember;
          return value?.memberType === 'CLINIC' ? value : undefined;
        }),
      );
      clinics.push(...batch.filter((row): row is PublicMember => !!row));
    }
    return clinics.sort((a, b) => memberName(a).localeCompare(memberName(b)));
  } catch {
    throw new Error('We couldn’t load this information. Please try again.');
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', abort);
  }
}
