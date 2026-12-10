import type { BatterStats, PitcherStats, Player } from '../types/kbo';
import { calcERA, calcOPS, formatIP } from '../engine/stats';

/** 1군·2군 콜업/강등 판단용 시즌 성적 요약 (1군 / 2군 퓨처스 한 줄씩) */

function rate3(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '-';
  return v >= 1 ? v.toFixed(3) : v.toFixed(3).replace(/^0/, '');
}

function firstTeamBatting(s: BatterStats): string | null {
  const pa = s.PA ?? 0;
  if (pa <= 0) return null;
  const ab = s.AB ?? 0;
  const avg = ab > 0 ? (s.H ?? 0) / ab : null;
  return `${s.G ?? 0}G ${pa}타석 · ${rate3(avg)} ${s.HR ?? 0}홈런 · OPS ${rate3(calcOPS(s))}`;
}

function firstTeamPitching(s: PitcherStats): string | null {
  const outs = s.outs ?? 0;
  if ((s.G ?? 0) <= 0 && outs <= 0) return null;
  const era = calcERA(s.ER, outs);
  const extra = (s.SV ?? 0) > 0 ? ` ${s.SV}세` : (s.HLD ?? 0) > 0 ? ` ${s.HLD}홀` : '';
  return `${s.G ?? 0}G ${formatIP(outs)}이닝 · ${s.W ?? 0}승${s.L ?? 0}패${extra} · ERA ${era === null ? '-' : era.toFixed(2)}`;
}

function futuresBatting(p: Player): string | null {
  const f = p.futuresStats;
  if (!f || (f.AB ?? 0) <= 0) return null;
  const bb = f.BB ?? 0;
  const pa = Math.max(1, f.PA ?? f.AB + bb);
  const obp = (f.H + bb) / pa;
  const slg = (f.H + (f.B2 ?? 0) + (f.B3 ?? 0) * 2 + f.HR * 3) / Math.max(1, f.AB);
  return `${f.G}G · ${rate3(f.H / Math.max(1, f.AB))} ${f.HR}홈런 · OPS ${rate3(obp + slg)}`;
}

function futuresPitching(p: Player): string | null {
  const f = p.futuresStats;
  if (!f || (f.outs ?? 0) <= 0) return null;
  const era = calcERA(f.ER, f.outs);
  return `${f.G}G ${formatIP(f.outs)}이닝 · ${f.W}승${f.L}패 · ERA ${era === null ? '-' : era.toFixed(2)}`;
}

export function RosterSeasonStatsCell({ player }: { player: Player }) {
  const isPitcher = player.role === '투수';
  const first = isPitcher
    ? firstTeamPitching(player.stats as PitcherStats)
    : firstTeamBatting(player.stats as BatterStats);
  const fut = isPitcher ? futuresPitching(player) : futuresBatting(player);
  if (!first && !fut) {
    return <span className="text-[10px] text-slate-400">기록 없음</span>;
  }
  return (
    <div className="space-y-0.5 text-[10px] font-mono-stats leading-tight whitespace-nowrap">
      {first && (
        <div className="text-slate-700 dark:text-slate-200">
          <span className="inline-block w-6 font-sans font-extrabold text-orange-600 dark:text-orange-400">1군</span>
          {first}
        </div>
      )}
      {fut && (
        <div className="text-slate-500 dark:text-slate-400">
          <span className="inline-block w-6 font-sans font-extrabold text-sky-600 dark:text-sky-400">2군</span>
          {fut}
        </div>
      )}
    </div>
  );
}

/**
 * 정렬용 시즌 성적 점수 (높을수록 좋음): 타자 OPS×10, 투수 10−ERA. 1군 기록 우선, 없으면 2군 기록(15% 할인).
 * 기록이 없으면 -99.
 */
export function getSeasonPerformanceScore(p: Player): number {
  if (p.role === '투수') {
    const s = p.stats as PitcherStats;
    if ((s.outs ?? 0) >= 9) return 10 - (calcERA(s.ER, s.outs) ?? 10);
    const f = p.futuresStats;
    if (f && f.outs >= 9) return (10 - (calcERA(f.ER, f.outs) ?? 10)) * 0.85;
    return -99;
  }
  const s = p.stats as BatterStats;
  if ((s.PA ?? 0) >= 10) return (calcOPS(s) ?? 0) * 10;
  const f = p.futuresStats;
  if (f && f.AB >= 10) {
    const bb = f.BB ?? 0;
    const pa = Math.max(1, f.PA ?? f.AB + bb);
    const ops = (f.H + bb) / pa + (f.H + (f.B2 ?? 0) + (f.B3 ?? 0) * 2 + f.HR * 3) / Math.max(1, f.AB);
    return ops * 10 * 0.85;
  }
  return -99;
}