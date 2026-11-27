'use client';

import { useResearchVerdicts } from '@/hooks/api/useResearchVerdicts';
import type { ResearchVerdictKind } from '@/lib/researchVerdicts';

const KIND_STYLE: Record<ResearchVerdictKind, { bg: string; text: string; border: string }> = {
  REFUTE: { bg: 'rgba(239,68,68,0.12)', text: 'var(--bear)', border: 'var(--bear)' },
  REFUTE_LEVIER: { bg: 'rgba(239,68,68,0.12)', text: 'var(--bear)', border: 'var(--bear)' },
  SANS_EFFET: { bg: 'rgba(148,163,184,0.12)', text: 'var(--muted)', border: 'var(--border)' },
  NON_REFUTE: { bg: 'rgba(34,197,94,0.12)', text: 'var(--bull)', border: 'var(--bull)' },
  NON_DEMONTRE: { bg: 'rgba(234,179,8,0.12)', text: '#eab308', border: '#eab308' },
  BLOQUE: { bg: 'rgba(234,179,8,0.12)', text: '#eab308', border: '#eab308' },
  INVALIDE: { bg: 'rgba(239,68,68,0.18)', text: 'var(--bear)', border: 'var(--bear)' },
  EN_COURS: { bg: 'rgba(148,163,184,0.08)', text: 'var(--dim)', border: 'var(--border)' },
};

const KIND_LABEL: Record<ResearchVerdictKind, string> = {
  REFUTE: 'RÉFUTÉ',
  REFUTE_LEVIER: 'RÉFUTÉ LEVIER',
  SANS_EFFET: 'SANS EFFET',
  NON_REFUTE: 'NON RÉFUTÉ',
  NON_DEMONTRE: 'NON DÉMONTRÉ',
  BLOQUE: 'BLOQUÉ',
  INVALIDE: 'INVALIDE',
  EN_COURS: 'EN COURS',
};

function Badge({ kind }: { kind: ResearchVerdictKind }) {
  const s = KIND_STYLE[kind];
  return (
    <span
      className="font-mono text-[0.5rem] uppercase tracking-[1px] px-1.5 py-0.5 rounded-[2px] whitespace-nowrap"
      style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}
    >
      {KIND_LABEL[kind]}
    </span>
  );
}

export default function ResearchVerdictsCard() {
  const { data, isLoading, error } = useResearchVerdicts();
  if (error) return null;
  const closed = data?.trials.filter((t) => t.verdict !== 'EN_COURS') ?? [];
  return (
    <div className="rounded border border-[var(--border)] bg-[var(--panel)] p-3">
      <div className="flex items-baseline justify-between">
        <h3 className="font-mono text-[0.6rem] uppercase tracking-[2px] text-[var(--label)]">
          Recherche — essais pré-enregistrés (V53)
        </h3>
        <span className="font-mono text-[0.5rem] text-[var(--dim)]">
          {data ? data.as_of.slice(0, 10) : '…'}
        </span>
      </div>
      {isLoading && (
        <p className="mt-2 font-mono text-[0.55rem] text-[var(--dim)]">chargement…</p>
      )}
      {!isLoading && !data && (
        <p className="mt-2 font-mono text-[0.55rem] text-[var(--dim)]">pas de données</p>
      )}
      {data && (
        <>
          <p className="mt-1 font-mono text-[0.5rem] text-[var(--dim)]">
            OOS 2026-09-01 → 2026-11-10 : {data.oos_opened ? 'ouverte' : 'fermée (jamais ouverte)'}{' '}
            {closed.length}/{data.trials.length} essais clos
          </p>
          <table className="mt-2 w-full">
            <tbody>
              {data.trials.map((t) => (
                <tr key={t.id} className="border-t border-[var(--border)]">
                  <td className="px-2 py-1.5 font-mono text-[0.55rem] text-[var(--label)]">{t.id}</td>
                  <td className="px-2 py-1.5 font-mono text-[0.55rem] text-[var(--muted)]">{t.name}</td>
                  <td className="px-2 py-1.5 font-mono text-[0.55rem] text-[var(--dim)]">{t.family}</td>
                  <td className="px-2 py-1.5 font-mono text-[0.5rem] text-[var(--dim)]">
                    {t.verdict_date ?? '—'}
                  </td>
                  <td className="px-2 py-1.5">
                    <Badge kind={t.verdict} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
