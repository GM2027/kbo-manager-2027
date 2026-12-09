import { KBO_TEAMS, STANDARD_TEAM_IDS } from '../data/kboTeams';
import { TeamId } from '../types/kbo';

export interface CustomTeamNameEntry {
  name: string;
  shortName: string;
}

export type CustomTeamNameMap = Partial<Record<TeamId, CustomTeamNameEntry>>;

/** 앱 로드 시점의 10개 구단 기본 구단명 (창단 구단 '신생'은 창단 프로필에서 별도 관리) */
const DEFAULT_TEAM_NAMES: Partial<Record<TeamId, CustomTeamNameEntry>> = Object.fromEntries(
  STANDARD_TEAM_IDS.map((tid) => [tid, { name: KBO_TEAMS[tid].name, shortName: KBO_TEAMS[tid].shortName }])
);

export const TEAM_NAME_LIMITS = { nameMax: 20, shortNameMax: 8 } as const;

export function isTeamNameEditable(teamId: TeamId): boolean {
  return Boolean(DEFAULT_TEAM_NAMES[teamId]);
}

export function getDefaultTeamName(teamId: TeamId): CustomTeamNameEntry | null {
  const d = DEFAULT_TEAM_NAMES[teamId];
  return d ? { ...d } : null;
}

/**
 * 에디터 사용자 지정 구단명을 전역 KBO_TEAMS에 즉시 동기화합니다.
 * (구단명·약칭이 순위표·일정·뉴스·선수단 등 모든 화면에 반영 / 미지정 구단은 기본 구단명으로 복원)
 */
export function setActiveCustomTeamNames(names?: CustomTeamNameMap | null): void {
  for (const tid of STANDARD_TEAM_IDS) {
    const def = DEFAULT_TEAM_NAMES[tid];
    if (!def) continue;
    const custom = names?.[tid];
    const name = custom?.name?.trim() || def.name;
    const shortName = custom?.shortName?.trim() || def.shortName;
    KBO_TEAMS[tid].name = name;
    KBO_TEAMS[tid].shortName = shortName;
  }
}
