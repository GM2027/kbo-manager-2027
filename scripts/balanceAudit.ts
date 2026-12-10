/**
 * 장기 밸런스 점검 (AI 자동 진행)
 *   npx tsx scripts/balanceAudit.ts [시즌수=5] [시드=20270]
 * 시즌마다 리그 OVR 분포·은퇴·유망주 성장·구단 재정 지표를 출력하고, 기준을 벗어나면 [경고]를 표시합니다.
 */
import { createNewCareer } from '../src/data/newGameTemplate';
import { simulateNextRegularSeries, simulateNextPostseasonGame } from '../src/engine/simulator';
import { advanceToNextSeason, computeSeasonAwards } from '../src/engine/transactions';
import type { CareerSave, Player } from '../src/types/kbo';

const seasons = Math.max(1, Number(process.argv[2] ?? 5));
const seed = Number(process.argv[3] ?? 20270);

const isActive = (p: Player) =>
  p.rosterTier === '1군' || p.rosterTier === '2군' || p.rosterTier === '육성' || p.rosterTier === '대기';

function snapshot(c: CareerSave) {
  const act = Object.values(c.players).filter((p) => isActive(p) && p.teamId);
  const first = act.filter((p) => p.rosterTier === '1군');
  const avg = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);
  return {
    active: act.length,
    avgOvrFirst: avg(first.map((p) => p.ability)),
    top85: act.filter((p) => p.ability >= 85).length,
    top80: act.filter((p) => p.ability >= 80).length,
    prospects: act.filter((p) => p.rosterTier !== '1군' && p.age <= 25 && p.ability < 70).map((p) => p.id),
  };
}

const warnings: string[] = [];
let career = createNewCareer({ teamId: 'LG', gmName: '밸런스점검', seed } as Parameters<typeof createNewCareer>[0]);

console.log(`장기 밸런스 점검: ${seasons}시즌 · seed ${seed}`);
console.log('시즌 | 1군평균OVR | OVR85+ | OVR80+ | 은퇴(평균나이) | 유망주→70+ | 적자구단 | 예산 범위(억)');

for (let s = 0; s < seasons; s++) {
  const before = snapshot(career);
  const startSeason = career.season;
  career.phase = 'REGULAR_SEASON';
  let guard = 0;
  while (career.phase === 'REGULAR_SEASON' && guard++ < 200) {
    career = simulateNextRegularSeries(career).nextCareer;
  }
  guard = 0;
  while (career.phase === 'POSTSEASON' && guard++ < 40) {
    career = simulateNextPostseasonGame(career).nextCareer;
  }
  career = computeSeasonAwards(career).nextCareer;
  const prevPlayers = career.players;
  career = advanceToNextSeason(career).nextCareer;

  const retired = Object.values(career.players).filter(
    (p) => p.rosterTier === '은퇴' && prevPlayers[p.id] && prevPlayers[p.id].rosterTier !== '은퇴'
  );
  const retAge = retired.length ? retired.reduce((s2, p) => s2 + p.age, 0) / retired.length : 0;
  const young = retired.filter((p) => p.age <= 30).length;
  const grown = before.prospects.filter((id) => (career.players[id]?.ability ?? 0) >= 70).length;
  const after = snapshot(career);

  const ledger = (career.seasonBudgetLedger ?? []).filter((r) => r.season === career.season);
  const budgets = ledger.map((r) => r.budgetBillion).filter((x) => x > 0);
  const deficits = ledger.filter((r) => r.deficitBillion > 0).length;

  console.log(
    `${startSeason} | ${after.avgOvrFirst.toFixed(1)} | ${after.top85} | ${after.top80} | ${retired.length}명(${retAge.toFixed(1)}세, 30세 이하 ${young}) | ${grown}/${before.prospects.length} | ${deficits} | ${budgets.length ? `${Math.min(...budgets).toFixed(0)}~${Math.max(...budgets).toFixed(0)}` : '-'}`
  );

  if (after.avgOvrFirst > before.avgOvrFirst + 2) warnings.push(`${startSeason}: 1군 평균 OVR 급등 (${before.avgOvrFirst.toFixed(1)}→${after.avgOvrFirst.toFixed(1)})`);
  if (after.avgOvrFirst < before.avgOvrFirst - 2) warnings.push(`${startSeason}: 1군 평균 OVR 급락 (${before.avgOvrFirst.toFixed(1)}→${after.avgOvrFirst.toFixed(1)})`);
  if (after.top85 > 40) warnings.push(`${startSeason}: OVR 85+ 선수 과다 (${after.top85}명)`);
  if (retired.length < 5 || retired.length > 30) warnings.push(`${startSeason}: 은퇴자 수 이상 (${retired.length}명)`);
  if (young > 2) warnings.push(`${startSeason}: 30세 이하 은퇴 ${young}명`);
  if (before.prospects.length > 0 && grown / before.prospects.length > 0.25) warnings.push(`${startSeason}: 유망주 성장 과속`);
  if (budgets.some((b) => b < 100 || b > 210)) warnings.push(`${startSeason}: 예산 범위 이탈`);
}

console.log(warnings.length ? `\n[경고] ${warnings.length}건\n- ${warnings.join('\n- ')}` : '\n[정상] 모든 지표가 기준 범위 안에 있습니다.');
