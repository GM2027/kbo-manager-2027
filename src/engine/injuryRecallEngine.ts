/**
 * 부상 말소 선수 완치 후 1군 자동 복귀 (사용자 구단)
 * - 부상 발생 이후(부상 중) 2군으로 말소된 사용자 구단 선수가 완치되면, 자동 진행 중에도 1군으로 복귀시킨다.
 *   (AI 구단은 reconcileAiFirstTeamRosterInPlace 가 이미 처리 · 사용자 구단만 누락되어 2군에 고착되던 문제)
 * - 판정: 말소 시점(lastDemotedRound) ≥ 부상 발생 시점(occurredRound) → 부상으로 인한 말소
 *   → 완치 순간 recallAfterInjuryPending 표시 (기존 세이브의 부상 말소 선수에도 그대로 적용)
 * - KBO 규정 유지: 말소 후 10일(경기) 재등록 제한, 1군 등록 30명(9월 33명) · 출장 28명(9월 33명)
 *   등록 정원이 가득 찬 경우, 같은 역할 1군 비주전(선발 타순·선발 로테이션 제외) 중
 *   복귀 선수보다 능력치가 낮은 최저 선수 1명을 2군으로 내려 자리를 만든다 (부상 대체 선수 정리).
 * - 정규시즌에만 동작 (포스트시즌 30인 명단·오프시즌은 변경하지 않음)
 */
import { CareerSave, Player } from '../types/kbo';
import { canPlayerAppearInFirstTeam } from './developmentalEngine';
import { freeGameDayActiveSlotInPlace, getGameDayActiveLimitForCareer } from './expansionRules';
import { reconcileTeamLineupPositionsInPlace } from './lineupValidationEngine';
import { getCareerCurrentIsoDate } from './ageEngine';
import { isMilitaryServing } from './militaryEngine';

/** KBO 1군 엔트리 말소 후 재등록 제한 (10일) */
export const INJURY_RECALL_REREGISTER_GAMES = 10;

/** 완치 직전 호출: 부상 중 2군 말소된 사용자 구단 선수면 자동 복귀 대기 표시 */
export function markInjuryDemotedPlayerForRecallInPlace(career: CareerSave, p: Player): void {
  // 정규시즌 중 완치만 대상 (오프시즌·포스트시즌 완치 선수는 다음 시즌 단장 엔트리 구성에 맡김 · 대기 표시 이월 방지)
  if (career.phase !== 'REGULAR_SEASON') return;
  if (p.teamId !== career.playerTeamId || p.rosterTier !== '2군' || !p.injury) return;
  const occurred = p.injury.occurredRound;
  if (typeof p.lastDemotedRound !== 'number' || typeof occurred !== 'number') return;
  if (p.lastDemotedRound >= occurred) p.recallAfterInjuryPending = true;
}

function registeredLimit(career: CareerSave): number {
  const month = Number(getCareerCurrentIsoDate(career).slice(5, 7)) || 3;
  return career.phase === 'REGULAR_SEASON' && month >= 9 ? 33 : 30;
}

/**
 * 매일 회복 처리 후 호출. 복귀 조건을 충족한 대기 선수를 1군으로 등록하고 기록을 남긴다.
 * @returns 복귀한 선수 이름 목록
 */
export function autoRecallHealedInjuryDemotedPlayersInPlace(career: CareerSave): string[] {
  const teamId = career.playerTeamId;
  const team = career.teams[teamId];
  if (!team) return [];
  const pending = Object.values(career.players).filter((p) => p.recallAfterInjuryPending);
  if (pending.length === 0) return [];
  if (career.phase !== 'REGULAR_SEASON') return [];

  const recalled: string[] = [];
  const date = getCareerCurrentIsoDate(career);
  for (const p of pending.sort((a, b) => b.ability - a.ability)) {
    // 이미 수동 콜업·이적·방출 등으로 상황이 바뀌었으면 대기 해제
    if (p.teamId !== teamId || p.rosterTier !== '2군') {
      p.recallAfterInjuryPending = undefined;
      continue;
    }
    if (p.injury) continue; // 재부상 → 완치 후 다시 판정
    if (
      !canPlayerAppearInFirstTeam(p) ||
      isMilitaryServing(p.militaryStatus) ||
      p.overseasTrainingLocation ||
      // 국가대표 소집 기간 중 (종료 라운드 경과 후 남아 있는 소집 기록은 복귀 차단하지 않음)
      (p.nationalTeamDuty && career.gamesPlayed < p.nationalTeamDuty.endRound)
    ) {
      continue;
    }
    if (
      typeof p.lastDemotedRound === 'number' &&
      career.gamesPlayed - p.lastDemotedRound < INJURY_RECALL_REREGISTER_GAMES
    ) {
      continue; // 말소 후 10일 재등록 제한 대기
    }

    const firstTeam = Object.values(career.players).filter((x) => x.teamId === teamId && x.rosterTier === '1군');
    let sentDown: Player | null = null;
    if (firstTeam.length >= registeredLimit(career)) {
      sentDown =
        firstTeam
          .filter(
            (x) =>
              x.role === p.role &&
              !x.injury &&
              x.ability < p.ability &&
              !team.lineupOrder.includes(x.id) &&
              !team.rotationOrder.includes(x.id) &&
              x.category === '국내'
          )
          .sort((a, b) => a.ability - b.ability)[0] ?? null;
      if (!sentDown) continue; // 내릴 수 있는 선수가 없으면 단장 판단에 맡김 (대기 유지)
      sentDown.rosterTier = '2군';
      sentDown.gameDayActive = false;
      sentDown.lastDemotedRound = career.gamesPlayed;
      team.benchOrder = team.benchOrder.filter((id) => id !== sentDown!.id);
      team.bullpenOrder = team.bullpenOrder.filter((id) => id !== sentDown!.id);
      team.rotationOrder = team.rotationOrder.filter((id) => id !== sentDown!.id);
      team.lineupOrder = team.lineupOrder.filter((id) => id !== sentDown!.id);
      if (team.lineupPositions) delete team.lineupPositions[sentDown.id];
    }

    p.rosterTier = '1군';
    p.recallAfterInjuryPending = undefined;
    freeGameDayActiveSlotInPlace(career, teamId, p.id, getGameDayActiveLimitForCareer(career));
    p.gameDayActive = true;
    team.lineupOrder = team.lineupOrder.filter((id) => id !== p.id);
    team.benchOrder = team.benchOrder.filter((id) => id !== p.id);
    team.rotationOrder = team.rotationOrder.filter((id) => id !== p.id);
    team.bullpenOrder = team.bullpenOrder.filter((id) => id !== p.id);
    if (p.role === '투수') {
      if (p.pitchRole === '선발' && team.rotationOrder.length < 5) team.rotationOrder.push(p.id);
      else team.bullpenOrder.push(p.id);
    } else {
      team.benchOrder.push(p.id);
    }
    reconcileTeamLineupPositionsInPlace(career, teamId);

    recalled.push(p.name);
    career.transactionLogs.unshift({
      id: `tx-injury-recall-${career.gamesPlayed}-${p.id}`,
      date,
      type: '엔트리',
      teamId,
      summary: `부상 완치 1군 자동 복귀: ${p.name} (${p.position} · 능력치 ${p.ability})`,
      detail: sentDown
        ? `1군 등록 정원 유지: ${sentDown.name} 2군 말소`
        : '부상 말소 후 완치 · 재등록 제한(10일) 경과',
    });
  }
  return recalled;
}
