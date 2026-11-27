/**
 * Verdicts de recherche (sprints pré-enregistrés type V53) — /crypto, carte ResearchVerdictsCard.
 * Source : /dash-data/research_verdicts.json, exporté par scripts/export_dashboard.py du repo
 * edge_discovery/v53_equity_carry (registre pré-enregistré + rapports). Côté client : /api proxy.
 */

export type ResearchVerdictKind =
  | 'REFUTE'
  | 'REFUTE_LEVIER'
  | 'SANS_EFFET'
  | 'NON_REFUTE'
  | 'NON_DEMONTRE'
  | 'BLOQUE'
  | 'INVALIDE'
  | 'EN_COURS';

export interface ResearchTrialVerdict {
  id: string;
  name: string;
  family: string;
  role: string;
  verdict: ResearchVerdictKind;
  verdict_label: string;
  verdict_date: string | null;
  counted: boolean;
}

export interface ResearchVerdictsPayload {
  as_of: string;
  prereg: string;
  oos_opened: boolean;
  trials: ResearchTrialVerdict[];
}

const KIND_BY_LABEL: Record<string, ResearchVerdictKind> = {
  'RÉFUTÉ': 'REFUTE',
  'RÉFUTÉ (pré-test)': 'REFUTE',
  'RÉFUTÉ (pour ce levier)': 'REFUTE_LEVIER',
  'sans effet': 'SANS_EFFET',
  'NON RÉFUTÉ': 'NON_REFUTE',
  'NON DÉMONTRÉ': 'NON_DEMONTRE',
  'BLOQUÉ (données)': 'BLOQUE',
  'INVALIDE': 'INVALIDE',
};

export function verdictKind(label: string): ResearchVerdictKind {
  if (label in KIND_BY_LABEL) return KIND_BY_LABEL[label];
  if (label.startsWith('sans effet')) return 'SANS_EFFET';
  if (label.startsWith('RÉFUTÉ')) return 'REFUTE_LEVIER';
  return 'EN_COURS';
}

/** Valide un payload exporté ; renvoie null si structure absente (pas d'invention de données). */
export function parseResearchVerdicts(body: unknown): ResearchVerdictsPayload | null {
  if (typeof body !== 'object' || body === null) return null;
  const b = body as Record<string, unknown>;
  if (typeof b.as_of !== 'string' || !Array.isArray(b.trials)) return null;
  const trials: ResearchTrialVerdict[] = [];
  for (const raw of b.trials) {
    if (typeof raw !== 'object' || raw === null) return null;
    const t = raw as Record<string, unknown>;
    if (
      typeof t.id !== 'string' ||
      typeof t.name !== 'string' ||
      typeof t.family !== 'string' ||
      typeof t.role !== 'string' ||
      typeof t.verdict_label !== 'string'
    ) {
      return null;
    }
    trials.push({
      id: t.id,
      name: t.name,
      family: t.family,
      role: t.role,
      verdict: verdictKind(t.verdict_label),
      verdict_label: t.verdict_label,
      verdict_date: typeof t.verdict_date === 'string' ? t.verdict_date : null,
      counted: t.counted === true,
    });
  }
  return {
    as_of: b.as_of,
    prereg: typeof b.prereg === 'string' ? b.prereg : '',
    oos_opened: b.oos_opened === true,
    trials,
  };
}
