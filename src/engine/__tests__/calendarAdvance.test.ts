import assert from 'node:assert/strict';
import { createNewCareer } from '../../data/newGameTemplate';
import {
  advanceCalendarOneStep,
  advanceCalendarToDate,
  buildMonthCalendarCells,
  getCalendarAdvanceWindow,
} from '../calendarAdvanceEngine';
import { getCurrentCareerDate } from '../salaryCapEngine';
import { simulateNextRegularGame } from '../simulator';

/** 1) 정규시즌 지정일 진행: 목표일 경기 직전에서 멈추고, 1경기씩 진행한 결과와 완전히 같다 */
function testSeasonAdvanceMatchesSingleGameSim() {
  const base = createNewCareer({ teamId: 'LG', gmName: '캘린더', seed: 77 });
  base.phase = 'REGULAR_SEASON';
  const win = getCalendarAdvanceWindow(base);
  assert.equal(win.mode, 'SEASON');
  const startDate = win.currentDate;
  const target = '2027-04-03';
  assert.ok(target > startDate);

  const res = advanceCalendarToDate(base, target, { stopOnMyInjury: false, stopOnTradeOffer: false });
  assert.equal(res.stopReason, 'TARGET_REACHED', res.stopMessage ?? '');
  const reached = getCurrentCareerDate(res.nextCareer).isoDate;
  assert.ok(reached >= target, `목표일(${target}) 이상이어야 함: ${reached}`);
  // 목표일 당일 경기는 치르지 않음
  assert.ok(
    res.nextCareer.gamesLedger.every((g) => g.date < target),
    '목표일 당일 이후 경기가 진행되면 안 됩니다'
  );
  assert.ok(res.nextCareer.gamesPlayed > 0);

  // 같은 횟수만큼 1경기 진행한 결과와 동일 (밸런스·난수 흐름 보존)
  let manual = base;
  for (let i = 0; i < res.steps; i++) manual = simulateNextRegularGame(manual).nextCareer;
  assert.equal(manual.gamesLedger.length, res.nextCareer.gamesLedger.length);
  assert.equal(manual.rngState, res.nextCareer.rngState);
  assert.deepEqual(
    manual.gamesLedger.map((g) => `${g.date}|${g.awayTeam}|${g.homeTeam}|${g.awayRuns}-${g.homeRuns}`),
    res.nextCareer.gamesLedger.map((g) => `${g.date}|${g.awayTeam}|${g.homeTeam}|${g.awayRuns}-${g.homeRuns}`)
  );
  // 원본 불변
  assert.equal(base.gamesLedger.length, 0);
  console.log(`  ✓ season advance ${startDate} → ${reached} (${res.steps} game-days) matches single-game sim`);
}

/** 2) 지난 날짜·오늘로는 진행하지 않는다 */
function testNoBackwardAdvance() {
  const base = createNewCareer({ teamId: '한화', gmName: '캘린더', seed: 5 });
  base.phase = 'REGULAR_SEASON';
  const win = getCalendarAdvanceWindow(base);
  const res = advanceCalendarOneStep(base, win.currentDate);
  assert.equal(res.stopReason, 'TARGET_REACHED');
  assert.equal(res.nextCareer, base, '진행하지 않으면 같은 객체를 돌려줘야 합니다');
  console.log('  ✓ no advance to today/past');
}

/** 3) 포스트시즌은 막혀 있고, 개막 준비 단계는 개막일 전날이 상한 */
function testWindows() {
  const ps = createNewCareer({ teamId: 'KIA', gmName: '캘린더', seed: 9 });
  ps.phase = 'POSTSEASON';
  assert.equal(getCalendarAdvanceWindow(ps).mode, 'BLOCKED');

  const ob = createNewCareer({ teamId: 'KIA', gmName: '캘린더', seed: 9 });
  const w = getCalendarAdvanceWindow(ob);
  const opening = ob.schedule[0].dates[0];
  assert.equal(w.mode, 'NON_SEASON');
  assert.ok(w.maxTargetDate! < opening, '개막일 이전까지만 진행 가능해야 합니다');

  // 상한을 넘는 목표를 줘도 개막일을 넘지 않는다
  const res = advanceCalendarToDate(ob, `${ob.season}-05-01`);
  assert.ok(getCurrentCareerDate(res.nextCareer).isoDate < opening);
  assert.equal(res.nextCareer.phase, ob.phase, '개막(단계 전환)은 자동으로 일어나지 않아야 합니다');

  const off = createNewCareer({ teamId: 'KIA', gmName: '캘린더', seed: 9 });
  off.phase = 'OFFSEASON';
  off.currentDate = `${off.season}-12-20`;
  const ow = getCalendarAdvanceWindow(off);
  assert.equal(ow.maxTargetDate, `${off.season}-12-31`, '연도 전환 전 오프시즌은 12월 31일이 상한');
  console.log('  ✓ advance windows (postseason blocked, opening/year-end caps)');
}

/** 4) 월간 달력: 42칸, 치른 경기 결과·예정 경기 표시 */
function testMonthCells() {
  const base = createNewCareer({ teamId: 'LG', gmName: '캘린더', seed: 77 });
  base.phase = 'REGULAR_SEASON';
  const played = advanceCalendarToDate(base, '2027-04-01', { stopOnMyInjury: false, stopOnTradeOffer: false }).nextCareer;
  const cells = buildMonthCalendarCells(played, 2027, 3);
  assert.equal(cells.length, 42);
  const opening = base.schedule[0].dates[0];
  const openCell = cells.find((c) => c.iso === opening);
  assert.ok(openCell && openCell.results.length > 0, '개막일 경기 결과가 표시되어야 합니다');
  const april = buildMonthCalendarCells(played, 2027, 4);
  assert.ok(april.some((c) => c.inMonth && c.scheduledGames.length > 0), '4월 예정 경기가 표시되어야 합니다');
  assert.equal(april.filter((c) => c.isToday).length, 1);
  console.log('  ✓ month calendar cells');
}

console.log('calendarAdvance.test');
testSeasonAdvanceMatchesSingleGameSim();
testNoBackwardAdvance();
testWindows();
testMonthCells();
console.log('calendarAdvance.test passed');
