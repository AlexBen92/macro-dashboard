/**
 * GET /api/research-verdicts — proxy VPS dash-data/research_verdicts.json.
 * Verdicts des essais pré-enregistrés V53 (rapport P1 + registre). Exporteur :
 * scripts/export_dashboard.py du repo /root/edge_discovery/v53_equity_carry (manuel, par sprint).
 */
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const DASH_DATA_ORIGIN = (
  process.env.DASH_DATA_ORIGIN || 'http://187.124.38.41/dash-data'
).replace(/\/$/, '');

export async function GET() {
  try {
    const res = await fetch(`${DASH_DATA_ORIGIN}/research_verdicts.json`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: `upstream ${res.status}` },
        { status: 502, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    const body = await res.json();
    return NextResponse.json(body, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json(
      { error: 'upstream timeout' },
      { status: 504, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
