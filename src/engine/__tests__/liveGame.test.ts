import assert from 'node:assert/strict';
import { createNewCareer } from '../../data/newGameTemplate';
import { LiveBaseballGame } from '../liveGameEngine';
import { getPositionProficiency } from '../positionEngine';
import {
  applyLiveUserGameResult,
  prepareLiveUserGame,
  simulateNextRegularGame,
  verifyGameBoxscoreIntegrity,
} from '../simulator';
import { CareerSave, GameRecord } from '../../types/kbo';

function findUserGame(before: CareerSave, after: CareerSave): GameRecord {
  const added = after.gamesLedger.slice(before.gamesLedger.length);
  const g = added.find((x) => x.awayTeam === after.playerTeamId || x.homeTeam === after.playerTeamId);
  assert.ok(g, '사용자 구단 경기가 기록되어야 합니다');
  return g!;
}

/** 1) 준비 단계는 원본 career를 바꾸지 않고, 빠른 진행과 같은 선발·라인업을 만든다 */
function testPrepareIsPureAndDeterministic() {
  const career = createNewCareer({ teamId: 'LG', gmName: '중계테스터', seed: 9101 });
  career.phase = 'REGULAR_SEASON';
  const rngBefore = career.rngState;
  const ledgerBefore = career.gamesLedger.length;

  const a = prepareLiveUserGame(career);
  const b = prepareLiveUserGame(career);
  assert.ok(a && b, '사용자 구단 경기가 준비되어야 합니다');
  assert.equal(career.rngState, rngBefore, '준비 단계는 원본 rngState를 바꾸지 않아야 합니다');
  assert.equal(career.gamesLedger.length, ledgerBefore, '준비 단계는 경기를 기록하지 않아야 합니다');
  assert.deepEqual(a!.ctx, b!.ctx, '같은 career에서 두 번 준비하면 같은 경기 상태여야 합니다');

  const quick = simulateNextRegularGame(career).nextCareer;
  const qg = findUserGame(career, quick);
  assert.equal(qg.awayTeam, a!.ctx.awayTeam);
  assert.equal(qg.homeTeam, a!.ctx.homeTeam);
  console.log('  ✓ prepare is pure & deterministic');
}

/** 2) 중계로 끝까지 진행한 결과가 그대로 시즌 기록에 반영된다 */
function testLiveResultIsApplied() {
  let career = createNewCareer({ teamId: '한화', gmName: '중계테스터', seed: 4242 });
  career.phase = 'REGULAR_SEASON';
  let totalRuns = 0;
  let games = 0;
  let managed = 0;

  for (let i = 0; i < 24; i++) {
    const prepared = prepareLiveUserGame(career);
    if (!prepared) {
      career = simulateNextRegularGame(career).nextCareer;
      continue;
    }
    const g = new LiveBaseballGame(prepared.input, career.playerTeamId, prepared.seed);

    // 감독 지시를 섞어서 진행: 공격 작전 / 투수 교체 / 대타
    let guard = 0;
    while (!g.isFinal && guard < 60000) {
      if (g.phase === 'PRE_PA' && !g.autoManageUser) {
        if (g.userIsBatting) {
          const av = g.getTacticAvailability();
          if (av.sacBunt && g.inning >= 7 && i % 2 === 0) {
            if (g.setOffenseTactic('sac_bunt').ok) managed += 1;
          } else if (g.inning === 8 && g.getAvailableBench().length > 0 && i % 3 === 0) {
            if (g.pinchHit(g.getAvailableBench()[0].id).ok) managed += 1;
          }
        } else if (g.inning === 6 && g.outs === 0 && g.currentPitcher.line.PC > 60) {
          const rp = g.userSide.relieversPool.find((r) => !g.userSide.usedPitcherIds.has(r.id));
          if (rp && g.changePitcher(rp.id).ok) managed += 1;
        }
      }
      g.advance();
      guard += 1;
    }
    assert.ok(g.isFinal, '경기가 정상 종료되어야 합니다');
    const result = g.getResult();

    // 이닝 합계 = 최종 점수
    const awaySum = result.awayInnings.reduce((s, r) => s + r, 0);
    const homeSum = result.homeInnings.reduce<number>((s, r) => s + (r ?? 0), 0);
    assert.equal(awaySum, result.awayRuns, '원정 이닝 합계 = 득점');
    assert.equal(homeSum, result.homeRuns, '홈 이닝 합계 = 득점');
    // 타자 득점 합계 = 팀 득점, 투수 실점 합계 = 상대 득점
    assert.equal(result.awayBatters.reduce((s, b) => s + b.R, 0), result.awayRuns, '원정 타자 R 합계');
    assert.equal(result.homeBatters.reduce((s, b) => s + b.R, 0), result.homeRuns, '홈 타자 R 합계');
    assert.equal(result.homePitchers.reduce((s, p) => s + p.R, 0), result.awayRuns, '홈 투수 실점 합계');
    assert.equal(result.awayPitchers.reduce((s, p) => s + p.R, 0), result.homeRuns, '원정 투수 실점 합계');

    const before = career;
    career = applyLiveUserGameResult(career, result).nextCareer;
    const rec = findUserGame(before, career);
    assert.equal(rec.awayRuns, result.awayRuns, '기록된 원정 점수 = 중계 결과');
    assert.equal(rec.homeRuns, result.homeRuns, '기록된 홈 점수 = 중계 결과');
    const integrity = verifyGameBoxscoreIntegrity(rec);
    assert.ok(integrity.valid, `박스스코어 검증 실패: ${integrity.issues.join(' / ')}`);

    totalRuns += result.awayRuns + result.homeRuns;
    games += 1;
  }

  assert.ok(games >= 15, `중계 경기 수가 충분해야 합니다 (${games})`);
  const rpg = totalRuns / games;
  console.log(`  ✓ ${games} live games applied · ${(rpg).toFixed(2)} runs/game (both teams) · ${managed} manager orders`);
  assert.ok(rpg > 5 && rpg < 14, `경기당 양 팀 합계 득점이 현실 범위여야 합니다 (${rpg.toFixed(2)})`);
}

/** 3) 시리즈 진행 모드: 같은 시리즈의 경기를 한 경기씩 이어서 중계하면 시리즈가 정상 완료된다 */
function testLiveSeriesChain() {
  let career = createNewCareer({ teamId: 'KIA', gmName: '중계테스터', seed: 5150 });
  career.phase = 'REGULAR_SEASON';
  const seriesIndex = career.currentSeriesIndex;
  const totalGames = Math.max(1, career.schedule[seriesIndex].dates.length);
  let played = 0;
  while (career.currentSeriesIndex === seriesIndex) {
    const gameNo = career.schedule[seriesIndex].completedRounds + 1;
    const prepared = prepareLiveUserGame(career);
    assert.ok(prepared, `${gameNo}차전이 준비되어야 합니다`);
    const g = new LiveBaseballGame(prepared!.input, career.playerTeamId, prepared!.seed);
    g.runToEnd();
    const result = g.getResult();
    const before = career;
    career = applyLiveUserGameResult(career, result).nextCareer;
    const rec = findUserGame(before, career);
    assert.equal(rec.awayRuns + rec.homeRuns, result.awayRuns + result.homeRuns, `${gameNo}차전 점수 반영`);
    played += 1;
    assert.ok(played <= totalGames, '시리즈 경기 수를 넘지 않아야 합니다');
  }
  assert.equal(played, totalGames, `시리즈 ${totalGames}경기가 모두 중계로 진행되어야 합니다`);
  assert.equal(career.currentSeriesIndex, seriesIndex + 1, '시리즈 완료 후 다음 시리즈로 넘어가야 합니다');
  console.log(`  ✓ live series chain: ${played}/${totalGames} games, advanced to next series`);
}

/** 4) 포수 타석에 비포수 대타 기용 → 다음 수비 때 백업 포수 자동 투입 */
function testPinchHitForCatcher() {
  const career = createNewCareer({ teamId: 'KIA', gmName: '중계테스터', seed: 321 });
  career.phase = 'REGULAR_SEASON';
  const prepared = prepareLiveUserGame(career)!;
  const g = new LiveBaseballGame(prepared.input, career.playerTeamId, prepared.seed);
  const atCatcher = () =>
    g.phase === 'PRE_PA' && g.userIsBatting && g.battingSide.activeLineup[g.currentSlotIdx]?.pos === 'C';
  let guard = 0;
  while (!g.isFinal && !atCatcher() && guard++ < 60000) g.advance();
  assert.ok(atCatcher(), '포수 타석을 찾아야 합니다');
  const side = g.battingSide;
  const nonCatcher = g.getAvailableBench(side).find((b) => getPositionProficiency(b, 'C') < 45)!;
  assert.ok(nonCatcher, '비포수 벤치 야수');
  assert.equal(g.getPinchHitCatcherStatus(nonCatcher.id), 'NEEDS_BACKUP_CATCHER');
  const res = g.pinchHit(nonCatcher.id);
  assert.ok(res.ok, res.message);
  while (!g.isFinal && g.userIsBatting && guard++ < 60000) g.advance();
  while (!g.isFinal && !(g.phase === 'PRE_PA' && !g.userIsBatting) && guard++ < 60000) g.advance();
  if (!g.isFinal) {
    const c = side.activeLineup.filter((s) => s.pos === 'C');
    assert.equal(c.length, 1);
    assert.ok(getPositionProficiency(c[0].player, 'C') >= 45, '수비 때 실제 포수가 마스크를 써야 합니다');
  }
  // 백업 포수가 없으면 차단
  const g2 = new LiveBaseballGame(prepareLiveUserGame(career)!.input, career.playerTeamId, prepared.seed);
  guard = 0;
  while (!(g2.phase === 'PRE_PA' && g2.userIsBatting && g2.battingSide.activeLineup[g2.currentSlotIdx]?.pos === 'C') && guard++ < 60000) g2.advance();
  g2.battingSide.benchPool = g2.battingSide.benchPool.filter((b) => getPositionProficiency(b, 'C') < 45);
  const lineupHasC = g2.battingSide.activeLineup.some((s) => s.pos !== 'C' && s.pos !== 'DH' && s.pos !== 'SP' && getPositionProficiency(s.player, 'C') >= 45);
  if (!lineupHasC) {
    const nc = g2.getAvailableBench(g2.battingSide)[0];
    assert.equal(g2.getPinchHitCatcherStatus(nc.id), 'BLOCKED');
    assert.equal(g2.pinchHit(nc.id).ok, false);
  }
  console.log('  ✓ non-catcher can pinch hit for the catcher when a backup catcher remains');
}

console.log('liveGame.test');
testPrepareIsPureAndDeterministic();
testLiveResultIsApplied();
testLiveSeriesChain();
testPinchHitForCatcher();
console.log('liveGame.test passed');
