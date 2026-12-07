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
