import { KBO_TEAMS } from '../data/kboTeams';
import {
  allocateTeamUniformNumber,
  ensurePlayerRichMetadata,
  ensurePlayerUniformNumberUniqueInPlace,
  REAL_KBO_RETIRED_NUMBERS,
} from '../data/playerMetadata';
import { ensureVirtualDraftedRookiePortraitsInPlace } from '../data/virtualRookiePortraits';
import { CareerSave, TeamId } from '../types/kbo';
import { ensurePlayerOotpRatingsInPlace } from './ootpRatingsEngine';

function getClubRetiredNumbersForRookieJoin(career: CareerSave, teamId: TeamId): number[] {
  const base = REAL_KBO_RETIRED_NUMBERS[teamId] ?? [];
  const histRetired = (career.leagueHistory?.retiredNumbers ?? [])
    .filter((r) => r.teamId === teamId)
    .map((r) => r.number);
  const ceremonyRetired = (career.retirementCeremonies ?? [])
    .filter((c) => c.teamId === teamId && c.numberRetired && typeof c.uniformNumber === 'number')
    .map((c) => c.uniformNumber as number);
  return Array.from(new Set([...base, ...histRetired, ...ceremonyRetired]));
}

/**
 * 시즌 중(정규시즌 9월·포스트시즌) 신인 드래프트로 지명되어 대기 중인 신인 선수들을
 * 시즌 종료(OFFSEASON 진입) 시점에 각 구단 2군 정식 로스터로 일괄 합류시킵니다. (중복 실행 안전)
 */
export function joinPendingDraftedRookiesInPlace(
  career: CareerSave,
  options?: { dateStr?: string; targetJoinSeason?: number }
): { joinedCount: number; myJoinedNames: string[]; joinSeason: number | null } {
  const queue = career.pendingDraftedRookies;
  if (!queue || queue.length === 0) {
    return { joinedCount: 0, myJoinedNames: [], joinSeason: null };
  }

  const maxJoinSeason = options?.targetJoinSeason ?? career.season + 1;
  const dateStr = options?.dateStr ?? career.currentDate ?? `${career.season}-11-12`;
  const remaining = [];
  let joinedCount = 0;
  let joinedSeason: number | null = null;
  const myJoinedNames: string[] = [];

  for (const entry of queue) {
    if (entry.joinSeason > maxJoinSeason) {
      remaining.push(entry);
      continue;
    }

    const p = entry.player;
    if (!career.players[p.id]) {
      p.rosterTier = '2군';
      p.gameDayActive = false;
      p.clubTenureSeasons = 1;
      const retiredNums = getClubRetiredNumbersForRookieJoin(career, p.teamId);
      if (p.uniformNumber === undefined) {
        p.uniformNumber = allocateTeamUniformNumber(
          career.players,
          p.teamId,
          false,
          undefined,
          retiredNums
        );
      } else {
        ensurePlayerUniformNumberUniqueInPlace(career.players, p, retiredNums);
      }
      ensurePlayerRichMetadata(p);
      ensurePlayerOotpRatingsInPlace(p);
      career.players[p.id] = p;
      joinedCount++;
      joinedSeason = joinedSeason ?? entry.joinSeason;
      if (p.teamId === career.playerTeamId) {
        myJoinedNames.push(`${p.name}(${p.rookieInfo?.pickNotation ?? p.position})`);
      }
    }
  }

  career.pendingDraftedRookies = remaining;

  if (joinedCount > 0) {
    // 시즌 종료 후 각 구단 정식 합류 시점에 구단별 비중복 가상 신인 프로필 사진 자동 배정
    ensureVirtualDraftedRookiePortraitsInPlace(career);
    const classYear = joinedSeason ?? maxJoinSeason;
    if (!career.newsFeed) career.newsFeed = [];
    const newsId = `news-rookie-join-${classYear}`;
    if (!career.newsFeed.some((n) => n.id === newsId)) {
      career.newsFeed.unshift({
        id: newsId,
        season: classYear,
        date: dateStr,
        category: '이적·계약',
        headline: `[신인 선수 정식 합류] ${classYear} KBO 신인 드래프트 지명 선수 ${joinedCount}명, 시즌 종료 후 각 구단 합류!`,
        body: `${classYear} KBO 신인 드래프트에서 지명된 신인 선수 ${joinedCount}명이 시즌 종료와 함께 각 소속 구단에 정식 입단(2군 등록)하여 오프시즌 훈련과 새 시즌 준비에 돌입했습니다.`,
        teamId: career.playerTeamId,
        isHighlight: true,
      });
    }

    if (myJoinedNames.length > 0) {
      career.transactionLogs.unshift({
        id: `tx-rookie-join-${classYear}-${Date.now()}`,
        date: dateStr,
        type: '드래프트',
        teamId: career.playerTeamId,
        summary: `[${classYear} 신인 합류] 드래프트 지명 신인 ${myJoinedNames.length}명 구단 정식 합류 (2군 등록)`,
        detail: `${KBO_TEAMS[career.playerTeamId].shortName} 합류 명단: ${myJoinedNames.slice(0, 6).join(', ')}${myJoinedNames.length > 6 ? ` 외 ${myJoinedNames.length - 6}명` : ''}`,
      });
    }
  }

  return { joinedCount, myJoinedNames, joinSeason: joinedSeason };
}
