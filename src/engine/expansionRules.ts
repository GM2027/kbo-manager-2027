import { isExpansionCareer } from '../data/kboTeams';
import { CareerSave, ExpansionMilestoneRecord, TeamId } from '../types/kbo';

export interface TeamForeignQuotaLimits {
  maxRegular: number; // 기존 3명 / 신생 2027~2028 4명 / 신생 2029+ 3명
  maxSameRole: number; // 기존 2명 / 신생 2027~2028 3명 / 신생 2029+ 2명
  maxAsiaQuota: number; // 기본 1명 (리그 규정 연동)
  totalMax: number; // 기존 4명 / 신생 2027~2028 5명 / 신생 2029+ 4명
  baseSalaryCapUsd: number; // 기존 $4,000,000 / 신생 2027~2028 $5,000,000
  isExpansionExtraSlotActive: boolean;
  extraSlotEndSeason: number | null;
}

/**
 * 구단별 외국인 선수 · 아시아쿼터 보유 한도 조회
 * - 신생 제11구단은 2027~2028시즌 일반 외국인 4명 + 아시아쿼터 1명 (총 5명) 특례 적용
 * - 2029시즌부터는 기존 10개 구단과 동일하게 일반 외국인 3명 + 아시아쿼터 1명 (총 4명) 적용
 * - 단, 외국인 추가 슬롯이 있더라도 1군 엔트리 정원(30명 등록 / 28명 출장)은 절대 확대하지 않음
 */
export function getTeamForeignQuotaLimits(
  career: CareerSave | null | undefined,
  teamId: TeamId,
  asiaQuotaOverride?: number
): TeamForeignQuotaLimits {
  const maxAsiaQuota = asiaQuotaOverride ?? 1;
  const endSeason = career?.expansion?.foreignExtraSlotEndSeason ?? 2029;
  const isExpansionExtra =
    Boolean(career) &&
    isExpansionCareer(career) &&
    teamId === '신생' &&
    (career!.season || 2027) < endSeason;

  if (isExpansionExtra) {
    return {
      maxRegular: 4,
      maxSameRole: 3,
      maxAsiaQuota,
      totalMax: 4 + maxAsiaQuota,
      baseSalaryCapUsd: 5_000_000,
      isExpansionExtraSlotActive: true,
      extraSlotEndSeason: endSeason,
    };
  }

  return {
    maxRegular: 3,
    maxSameRole: 2,
    maxAsiaQuota,
    totalMax: 3 + maxAsiaQuota,
    baseSalaryCapUsd: 4_000_000,
    isExpansionExtraSlotActive: false,
    extraSlotEndSeason: teamId === '신생' ? endSeason : null,
  };
}

/** KBO 소속선수 보유 한도 (기존 10구단 · 신생 제11구단 완전 동일: 68명) */
export const KBO_EQUAL_OFFICIAL_ROSTER_LIMIT = 68;

/** KBO 정규 1군 기본 등록 인원 (기존 10구단 · 신생 제11구단 완전 동일: 30명, 엔트리 추가 특례 없음) */
export const KBO_EQUAL_FIRST_TEAM_REGISTERED_LIMIT = 30;

/** KBO 정규 1군 경기 출장 인원 (기존 10구단 · 신생 제11구단 완전 동일: 28명) */
export const KBO_EQUAL_FIRST_TEAM_ACTIVE_LIMIT = 28;

/**
 * 당일 출장 정원(maxActive)이 가득 찬 상태에서 새로 들어온 1군 선수(트레이드 영입·콜업·출장 전환)를
 * 출장 명단에 넣을 수 있도록, 같은 역할(투수/타자)의 출장 선수 중 선발 타순·선발 로테이션에 없는
 * 최저 능력치 선수 1명을 '1군 등록 유지 · 당일 출장 제외'로 돌려 자리를 만듭니다.
 * - 1군 등록 인원(30명)과 출장 정원(28명) 규정은 그대로 유지됩니다.
 * - 자리가 이미 비어 있으면 아무것도 바꾸지 않고 null 을 반환합니다.
 * - 같은 역할 후보가 없으면 다른 역할의 비주전 출장 선수 중에서 고릅니다.
 * @returns 출장 제외로 전환된 선수 (없으면 null)
 */
export function freeGameDayActiveSlotInPlace(
  career: CareerSave,
  teamId: TeamId,
  incomingPlayerId: string,
  maxActive: number
): CareerSave['players'][string] | null {
  const team = career.teams[teamId];
  const incoming = career.players[incomingPlayerId];
  if (!team || !incoming) return null;
  const activeOthers = Object.values(career.players).filter(
    (pl) =>
      pl.teamId === teamId &&
      pl.rosterTier === '1군' &&
      pl.gameDayActive &&
      pl.id !== incomingPlayerId
  );
  if (activeOthers.length < maxActive) return null;
  const nonStarters = activeOthers.filter(
    (pl) => !team.lineupOrder.includes(pl.id) && !team.rotationOrder.includes(pl.id)
  );
  const byAbility = (a: { ability: number }, b: { ability: number }) => a.ability - b.ability;
  const sameRole = nonStarters.filter((pl) => pl.role === incoming.role).sort(byAbility);
  const target = sameRole[0] ?? [...nonStarters].sort(byAbility)[0] ?? null;
  if (!target) return null;
  target.gameDayActive = false;
  return target;
}

/**
 * 창단 전용 최초 기록/이벤트 중복 없이 1회만 기록
 */
export function recordExpansionMilestoneInPlace(
  career: CareerSave,
  key: string,
  label: string,
  detail: string,
  date: string,
  playerName?: string
): ExpansionMilestoneRecord | null {
  if (!career.expansion) return null;
  if (!career.expansion.milestones) career.expansion.milestones = {};
  if (career.expansion.milestones[key]) return null; // 이미 달성된 최초 기록은 중복 발생 금지
  const rec: ExpansionMilestoneRecord = {
    key,
    label,
    season: career.season,
    date,
    detail,
    playerName,
  };
  career.expansion.milestones[key] = rec;
  return rec;
}
