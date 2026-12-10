import { isMilitaryServing } from '../engine/militaryEngine';
import { CareerSave, Player, Position, TeamId } from '../types/kbo';
import { TEAM_IDS } from './kboTeams';

export interface OpeningLineupSpecSlot {
  name: string;
  assignedPos: Position;
}

/**
 * 2027 개막 시점(보유 로스터 기준 · FA 계약 전) KBO 10개 구단 현실 반영 1~9번 선발 라인업
 * - 각 구단 실제 주전 포지션(9포지션 중복 0건) 및 KBO 현실 타순(테이블세터-클린업-하위-9번 연결)을 반영
 * - 프리게임 에디터 수정·부상·이적 등으로 지정 선수 중 1명이라도 출전 불가 시 자동으로 최적 타순 엔진으로 폴백
 */
export const REALISTIC_OPENING_LINEUPS_2027: Record<TeamId, OpeningLineupSpecSlot[]> = {
  LG: [
    { name: '신민재', assignedPos: '2B' },
    { name: '문성주', assignedPos: 'LF' },
    { name: '오스틴', assignedPos: '1B' },
    { name: '문보경', assignedPos: '3B' },
    { name: '문정빈', assignedPos: 'DH' },
    { name: '송찬의', assignedPos: 'RF' },
    { name: '오지환', assignedPos: 'SS' },
    { name: '이주헌', assignedPos: 'C' },
    { name: '박해민', assignedPos: 'CF' },
  ],
  한화: [
    { name: '정은원', assignedPos: '2B' },
    { name: '문현빈', assignedPos: 'CF' },
    { name: '페라자', assignedPos: 'RF' },
    { name: '노시환', assignedPos: '3B' },
    { name: '강백호', assignedPos: 'DH' },
    { name: '허인서', assignedPos: 'C' },
    { name: '최인호', assignedPos: 'LF' },
    { name: '채은성', assignedPos: '1B' },
    { name: '심우준', assignedPos: 'SS' },
  ],
  SSG: [
    { name: '최지훈', assignedPos: 'CF' },
    { name: '박성한', assignedPos: 'SS' },
    { name: '구자욱', assignedPos: 'LF' },
    { name: '최정', assignedPos: '3B' },
    { name: '리스 하인즈', assignedPos: 'RF' },
    { name: '고명준', assignedPos: '1B' },
    { name: '김재환', assignedPos: 'DH' },
    { name: '조형우', assignedPos: 'C' },
    { name: '정준재', assignedPos: '2B' },
  ],
  삼성: [
    { name: '김지찬', assignedPos: 'CF' },
    { name: '김성윤', assignedPos: 'RF' },
    { name: '최형우', assignedPos: 'DH' },
    { name: '디아즈', assignedPos: '1B' },
    { name: '강민호', assignedPos: 'C' },
    { name: '김영웅', assignedPos: '3B' },
    { name: '이재현', assignedPos: 'SS' },
    { name: '박승규', assignedPos: 'LF' },
    { name: '류지혁', assignedPos: '2B' },
  ],
  NC: [
    { name: '김주원', assignedPos: 'SS' },
    { name: '박민우', assignedPos: '2B' },
    { name: '박건우', assignedPos: 'RF' },
    { name: '요안 솔레르', assignedPos: '1B' },
    { name: '김형준', assignedPos: 'C' },
    { name: '김휘집', assignedPos: '3B' },
    { name: '이우성', assignedPos: 'LF' },
    { name: '손아섭', assignedPos: 'DH' },
    { name: '천재환', assignedPos: 'CF' },
  ],
  KT: [
    { name: '최원준', assignedPos: 'CF' },
    { name: '허경민', assignedPos: '3B' },
    { name: '안현민', assignedPos: 'RF' },
    { name: '힐리어드', assignedPos: 'LF' },
    { name: '김현수', assignedPos: 'DH' },
    { name: '장성우', assignedPos: 'C' },
    { name: '최지만', assignedPos: '1B' },
    { name: '권동진', assignedPos: 'SS' },
    { name: '류현인', assignedPos: '2B' },
  ],
  롯데: [
    { name: '황성빈', assignedPos: 'CF' },
    { name: '고승민', assignedPos: '2B' },
    { name: '레이예스', assignedPos: 'LF' },
    { name: '한동희', assignedPos: '3B' },
    { name: '윤동희', assignedPos: 'RF' },
    { name: '전준우', assignedPos: 'DH' },
    { name: '나승엽', assignedPos: '1B' },
    { name: '손성빈', assignedPos: 'C' },
    { name: '전민재', assignedPos: 'SS' },
  ],
  KIA: [
    { name: '홍창기', assignedPos: 'LF' },
    { name: '김선빈', assignedPos: '2B' },
    { name: '김도영', assignedPos: '3B' },
    { name: '카스트로', assignedPos: 'DH' },
    { name: '나성범', assignedPos: 'RF' },
    { name: '한준수', assignedPos: 'C' },
    { name: '박재현', assignedPos: 'CF' },
    { name: '오선우', assignedPos: '1B' },
    { name: '하주석', assignedPos: 'SS' },
  ],
  두산: [
    { name: '박찬호', assignedPos: 'SS' },
    { name: '김민석', assignedPos: 'LF' },
    { name: '라파엘 크루즈', assignedPos: 'RF' },
    { name: '양의지', assignedPos: 'C' },
    { name: '박준순', assignedPos: '2B' },
    { name: '양석환', assignedPos: '1B' },
    { name: '안재석', assignedPos: '3B' },
    { name: '박지훈', assignedPos: 'DH' },
    { name: '조수행', assignedPos: 'CF' },
  ],
  키움: [
    { name: '이주형', assignedPos: 'CF' },
    { name: '케스턴 히우라', assignedPos: '2B' },
    { name: '안치홍', assignedPos: 'DH' },
    { name: '데이비슨', assignedPos: '1B' },
    { name: '김웅빈', assignedPos: '3B' },
    { name: '김건희', assignedPos: 'C' },
    { name: '임병욱', assignedPos: 'LF' },
    { name: '추재현', assignedPos: 'RF' },
    { name: '어준서', assignedPos: 'SS' },
  ],
  신생: [],
};

function findAvailableFirstTeamHitterByName(
  career: CareerSave,
  teamId: TeamId,
  name: string,
  usedIds: Set<string>
): Player | undefined {
  const candidates = Object.values(career.players)
    .filter(
      (p) =>
        p.teamId === teamId &&
        p.role === '타자' &&
        p.name === name &&
        p.rosterTier === '1군' &&
        !p.injury &&
        !isMilitaryServing(p.militaryStatus) &&
        !usedIds.has(p.id)
    )
    .sort((a, b) => b.ability - a.ability);
  return candidates[0];
}

/**
 * 10개 구단 개막 선발 라인업을 현실 KBO 타순·수비 포지션으로 적용합니다.
 * - 해당 구단의 프리게임 에디터 수정 선수나 부상/이적 등으로 9명이 모두 1군에 있지 않으면 기존 최적 라인업을 보존합니다.
 */
export function applyRealisticOpeningLineupsInPlace(
  career: CareerSave,
  targetTeams: TeamId[] = TEAM_IDS
): number {
  const editorTouchedIds = new Set(Object.keys(career.editorOriginals?.players ?? {}));
  let appliedTeams = 0;

  for (const tid of targetTeams) {
    const team = career.teams[tid];
    const spec = REALISTIC_OPENING_LINEUPS_2027[tid];
    if (!team || !spec || spec.length !== 9) continue;

    const usedIds = new Set<string>();
    const usedPos = new Set<Position>();
    const resolved: { player: Player; assignedPos: Position }[] = [];
    let valid = true;

    for (const slot of spec) {
      if (usedPos.has(slot.assignedPos)) {
        valid = false;
        break;
      }
      const p = findAvailableFirstTeamHitterByName(career, tid, slot.name, usedIds);
      if (!p || editorTouchedIds.has(p.id)) {
        valid = false;
        break;
      }
      resolved.push({ player: p, assignedPos: slot.assignedPos });
      usedIds.add(p.id);
      usedPos.add(slot.assignedPos);
    }

    if (!valid || resolved.length !== 9) continue;

    const preservedStarterIdx = team.nextStarterIdx;
    const nextOrder: string[] = [];
    const nextPos: Record<string, Position> = {};
    for (const r of resolved) {
      r.player.rosterTier = '1군';
      r.player.gameDayActive = true;
      nextOrder.push(r.player.id);
      nextPos[r.player.id] = r.assignedPos;
    }

    team.lineupOrder = nextOrder;
    team.lineupPositions = nextPos;
    team.nextStarterIdx = preservedStarterIdx;

    const starterSet = new Set(nextOrder);
    team.benchOrder = Object.values(career.players)
      .filter(
        (p) =>
          p.teamId === tid &&
          p.role === '타자' &&
          p.rosterTier === '1군' &&
          !starterSet.has(p.id)
      )
      .sort((a, b) => b.ability - a.ability)
      .map((p) => p.id);

    appliedTeams++;
  }

  return appliedTeams;
}
