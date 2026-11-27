'use client';

import useSWR from 'swr';

import { parseResearchVerdicts, type ResearchVerdictsPayload } from '@/lib/researchVerdicts';

const fetcher = async (url: string): Promise<ResearchVerdictsPayload | null> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return parseResearchVerdicts(await res.json());
};

export function useResearchVerdicts(): {
  data: ResearchVerdictsPayload | null;
  isLoading: boolean;
  error: string | null;
} {
  const { data, error, isLoading } = useSWR<ResearchVerdictsPayload | null>(
    '/api/research-verdicts',
    fetcher,
    { refreshInterval: 6 * 3_600_000, revalidateOnFocus: false },
  );
  return {
    data: data ?? null,
    isLoading: isLoading && !data,
    error: error ? String(error) : null,
  };
}
