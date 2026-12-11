/**
 * 리그 전력 평준화 (정규시즌 승률 독주·추락 완화)
 * - 문제: 시즌 초 상승세 팀이 폼·시즌 기록 모멘텀·AI 라인업 조정으로 연쇄 가속해 .680~.700 독주,
 *         반대로 하위 팀은 .250~.330 까지 추락하는 시즌이 반복 (실제 KBO 1위 .600~.650 · 10위 .350~.400 내외)
 * - 보정: 팀 승률이 .500 에서 멀어질수록 반대 방향의 작은 경기일 컨디션 보정 (리그 합계 ≈ 0)
 *   · 20경기 이후부터 서서히 적용 (시즌 초 실력 차이는 그대로 드러남)
 *   · 최대 ±2.2 (능력치 2 수준) — 강팀은 여전히 강팀이며 전력 서열은 유지, 극단적 독주만 완화
 *   · 개인 능력치(OVR)·세이브 데이터는 변경하지 않음 · 포스트시즌 미적용
 */
import { CareerSave, TeamId } from '../types/kbo';

export const PARITY_START_GAMES = 20;
export const PARITY_RAMP_GAMES = 30;
/** 승률 편차 1.000 당 보정 크기 (예: .650 팀 → -1.8) */
export const PARITY_STRENGTH = 12;
export const PARITY_MAX_SHIFT = 2.2;

let cache: { ledger: unknown; length: number; rec: Map<TeamId, { w: number; l: number }> } | null = null;

function getRegularSeasonRecords(career: CareerSave): Map<TeamId, { w: number; l: number }> {
  const ledger = career.gamesLedger ?? [];
  if (cache && cache.ledger === ledger && cache.length === ledger.length) return cache.rec;
  const rec = new Map<TeamId, { w: number; l: number }>();
  const add = (t: TeamId, win: boolean) => {
    const r = rec.get(t) ?? { w: 0, l: 0 };
    if (win) r.w += 1;
    else r.l += 1;
    rec.set(t, r);
  };
  for (const g of ledger) {
    if (g.isPostseason || g.isDraw || g.awayRuns === g.homeRuns) continue;
    const awayWon = g.awayRuns > g.homeRuns;
    add(g.awayTeam, awayWon);
    add(g.homeTeam, !awayWon);
  }
  cache = { ledger, length: ledger.length, rec };
  return rec;
}

/** 팀 단위 평준화 보정값 (양수 = 하위 팀 반등 보정, 음수 = 독주 팀 견제) */
export function computeLeagueParityShift(career: CareerSave, teamId: TeamId): number {
  const r = getRegularSeasonRecords(career).get(teamId);
  if (!r) return 0;
  const games = r.w + r.l;
  if (games < PARITY_START_GAMES) return 0;
  const ramp = Math.min(1, (games - PARITY_START_GAMES) / PARITY_RAMP_GAMES);
  const gap = r.w / games - 0.5;
  const shift = -gap * PARITY_STRENGTH * ramp;
  return Number(Math.max(-PARITY_MAX_SHIFT, Math.min(PARITY_MAX_SHIFT, shift)).toFixed(3));
}
