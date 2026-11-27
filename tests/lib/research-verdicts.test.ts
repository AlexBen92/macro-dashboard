import { describe, expect, it } from 'vitest';

import { parseResearchVerdicts, verdictKind } from '@/lib/researchVerdicts';

const body = {
  as_of: '2026-11-27T19:30:00Z',
  prereg: 'prereg (commit 8069ffb, tag v53-prereg)',
  oos_opened: false,
  trials: [
    {
      id: 'V53-P1',
      name: 'carry perps actions HIP-3 8/3, levier 3x',
      family: 'carry',
      role: 'main',
      verdict_label: 'RÉFUTÉ (pour ce levier)',
      verdict_date: '2026-11-27',
      counted: true,
    },
    {
      id: 'V53-P2-V2',
      name: 'preference de tri dividende (V2)',
      family: 'dividende',
      role: 'declared_variant',
      verdict_label: 'sans effet (trades identiques à l\'essai principal, A42)',
      verdict_date: '2026-11-27',
      counted: true,
    },
    {
      id: 'V53-P3',
      name: 'carry rotation',
      family: 'carry',
      role: 'main',
      verdict_label: '',
      verdict_date: null,
      counted: true,
    },
  ],
};

describe('verdictKind', () => {
  it('mappe les libellés du §12', () => {
    expect(verdictKind('RÉFUTÉ (pour ce levier)')).toBe('REFUTE_LEVIER');
    expect(verdictKind('NON DÉMONTRÉ')).toBe('NON_DEMONTRE');
    expect(verdictKind('BLOQUÉ (données)')).toBe('BLOQUE');
  });

  it('préfixes et inconnu → EN_COURS', () => {
    expect(verdictKind('sans effet (x)')).toBe('SANS_EFFET');
    expect(verdictKind('')).toBe('EN_COURS');
  });
});

describe('parseResearchVerdicts', () => {
  it('parse un payload valide, verdict vide → EN_COURS', () => {
    const p = parseResearchVerdicts(body);
    expect(p).not.toBeNull();
    expect(p?.trials).toHaveLength(3);
    expect(p?.trials[0].verdict).toBe('REFUTE_LEVIER');
    expect(p?.trials[2].verdict).toBe('EN_COURS');
    expect(p?.oos_opened).toBe(false);
  });

  it('rejette structure absente (pas d\'invention)', () => {
    expect(parseResearchVerdicts(null)).toBeNull();
    expect(parseResearchVerdicts({})).toBeNull();
    expect(parseResearchVerdicts({ as_of: 'x' })).toBeNull();
    expect(
      parseResearchVerdicts({ ...body, trials: [{ id: 'x' }] }),
    ).toBeNull();
  });
});
