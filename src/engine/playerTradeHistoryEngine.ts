/**
 * 선수별 트레이드 히스토리 (표시 전용 · 세이브 구조 변경 없음)
 * - 기존에 저장되던 데이터만으로 재구성하므로 과거 세이브의 옛날 트레이드도 그대로 조회된다.
 *   · 선수 통산 소속팀(careerTeamHistory)의 moveType '트레이드' 항목 → 날짜 · 이전 구단 → 새 구단
 *   · 같은 날짜 · 같은 구단 쌍으로 반대 방향 이동한 선수 → 맞트레이드 상대(반대급부)
 *   · 같은 날짜 · 같은 방향 이동 선수 → 함께 이적한 선수
 *   · 전체 구단 영입 현황(leagueAcquisitions) → 은퇴 등으로 선수 데이터가 정리된 상대 선수 보완
 *   · 트랜잭션 로그 / 지명권 이동 기록 → 현금·지명권 조건
 * - 게임 시작 전 실제 KBO 트레이드(실존 이력)는 상대 선수 데이터가 없으므로 이력 메모만 표시한다.
 */
import { KBO_TEAMS } from '../data/kboTeams';
import { CareerSave, Player, PlayerTeamHistoryEntry, Position, TeamId } from '../types/kbo';

export interface TradeCounterpartPlayer {
  playerId?: string;
  name: string;
  position?: Position;
  /** 현재 소속 구단 (조회 시점) */
  currentTeamId?: TeamId;
  /** 현재 OVR (조회 시점 · 데이터가 남아 있을 때만) */
  currentAbility?: number;
}

export interface PlayerTradeHistoryItem {
  key: string;
  date?: string;
  season: number;
  fromTeamId?: TeamId;
  toTeamId?: TeamId;
  fromTeamLabel: string;
  toTeamLabel: string;
  /** 이 선수의 대가로 이전 구단이 받은 선수 */
  receivedPlayers: TradeCounterpartPlayer[];
  /** 같은 트레이드로 함께 이적한 선수 */
  movedTogether: TradeCounterpartPlayer[];
  /** 현금·지명권 등 부가 조건 (기록이 있을 때만) */
  conditions: string[];
  /** 게임 시작 전 실제 KBO 이력 (상대 선수 정보 없음) */
  isRealHistory: boolean;
  note?: string;
}

/** 실제 KBO 이력으로 간주하는 마지막 시즌 (게임은 2027 시즌부터 진행) */
export const REAL_HISTORY_LAST_SEASON = 2026;

const teamLabel = (id: TeamId | undefined, fallback?: string): string =>
  (id && KBO_TEAMS[id]?.name) || fallback || (id ? String(id) : '미상');

/** "LG→KIA 트레이드" 형식 메모에서 이전 구단 추출 (구단 코드 또는 약칭) */
function parseFromTeamInNote(note: string | undefined): TeamId | undefined {
  const m = note?.match(/^\s*([^\s→]+)\s*→\s*([^\s]+)\s*트레이드/);
  if (!m) return undefined;
  const token = m[1];
  const byId = (Object.keys(KBO_TEAMS) as TeamId[]).find((id) => id === token);
  if (byId) return byId;
  return (Object.keys(KBO_TEAMS) as TeamId[]).find((id) => KBO_TEAMS[id].shortName === token || KBO_TEAMS[id].name === token);
}

interface TradeMove {
  playerId: string;
  name: string;
  position: Position;
  date: string;
  fromTeamId: TeamId;
  toTeamId: TeamId;
}

function isKboTeamId(id: TeamId | undefined): id is TeamId {
  return Boolean(id && KBO_TEAMS[id]);
}

/** 한 선수의 통산 소속팀 이력에서 트레이드 이동 목록 (이전 구단은 직전 이력 또는 메모로 판정) */
function extractTradeMoves(p: Player): { entry: PlayerTeamHistoryEntry; idx: number; fromTeamId?: TeamId }[] {
  const hist = p.careerTeamHistory ?? [];
  const out: { entry: PlayerTeamHistoryEntry; idx: number; fromTeamId?: TeamId }[] = [];
  hist.forEach((h, idx) => {
    if (h.moveType !== '트레이드') return;
    const prev = idx > 0 ? hist[idx - 1] : undefined;
    const fromTeamId = parseFromTeamInNote(h.note) ?? (isKboTeamId(prev?.teamId) ? prev?.teamId : undefined);
    out.push({ entry: h, idx, fromTeamId });
  });
  return out;
}

/** 리그 전체 게임 내 트레이드 이동 인덱스 (날짜 기준) */
function buildLeagueTradeMoveIndex(career: CareerSave): Map<string, TradeMove[]> {
  const byDate = new Map<string, TradeMove[]>();
  const pool: Player[] = [
    ...Object.values(career.players ?? {}),
    ...(career.pendingDraftedRookies ?? []).map((e) => e.player),
  ];
  const seen = new Set<string>();
  for (const p of pool) {
    if (!p || seen.has(p.id)) continue;
    seen.add(p.id);
    for (const mv of extractTradeMoves(p)) {
      const d = mv.entry.transferDate;
      const to = mv.entry.teamId;
      if (!d || !mv.fromTeamId || !isKboTeamId(to)) continue;
      const list = byDate.get(d) ?? [];
      list.push({ playerId: p.id, name: p.name, position: p.position, date: d, fromTeamId: mv.fromTeamId, toTeamId: to });
      byDate.set(d, list);
    }
  }
  return byDate;
}

function toCounterpart(career: CareerSave, mv: { playerId?: string; name: string; position?: Position }): TradeCounterpartPlayer {
  const live = mv.playerId ? career.players?.[mv.playerId] : undefined;
  return {
    playerId: mv.playerId,
    name: live?.name ?? mv.name,
    position: live?.position ?? mv.position,
    currentTeamId: live?.teamId,
    currentAbility: live?.ability,
  };
}

/** 선수 1명의 트레이드 히스토리 (최신순) */
export function buildPlayerTradeHistory(career: CareerSave, player: Player): PlayerTradeHistoryItem[] {
  const moves = extractTradeMoves(player);
  if (moves.length === 0) return [];
  const index = buildLeagueTradeMoveIndex(career);
  const items: PlayerTradeHistoryItem[] = [];

  for (const { entry, idx, fromTeamId } of moves) {
    const toTeamId = isKboTeamId(entry.teamId) ? entry.teamId : undefined;
    const date = entry.transferDate;
    // 게임 시작(2027 시즌) 이전 트레이드는 실제 KBO 이력
    const isRealHistory = (date ? Number(date.slice(0, 4)) : entry.fromSeason) <= REAL_HISTORY_LAST_SEASON;
    const prev = idx > 0 ? player.careerTeamHistory?.[idx - 1] : undefined;

    const receivedPlayers: TradeCounterpartPlayer[] = [];
    const movedTogether: TradeCounterpartPlayer[] = [];
    const conditions: string[] = [];

    if (date && fromTeamId && toTeamId) {
      const sameDay = index.get(date) ?? [];
      for (const m of sameDay) {
        if (m.playerId === player.id) continue;
        if (m.fromTeamId === toTeamId && m.toTeamId === fromTeamId) receivedPlayers.push(toCounterpart(career, m));
        else if (m.fromTeamId === fromTeamId && m.toTeamId === toTeamId) movedTogether.push(toCounterpart(career, m));
      }
      // 선수 데이터가 정리된(은퇴·말소 등) 상대 선수는 전체 구단 영입 현황 기록으로 보완
      const known = new Set([player.id, ...receivedPlayers.map((r) => r.playerId), ...movedTogether.map((r) => r.playerId)]);
      for (const acq of career.leagueAcquisitions ?? []) {
        if (acq.category !== '트레이드' || acq.date !== date) continue;
        if (acq.playerId && known.has(acq.playerId)) continue;
        const prevLabel = acq.previousTeamLabel;
        const fromIsTo = prevLabel === KBO_TEAMS[toTeamId]?.shortName || prevLabel === KBO_TEAMS[toTeamId]?.name;
        const fromIsFrom = prevLabel === KBO_TEAMS[fromTeamId]?.shortName || prevLabel === KBO_TEAMS[fromTeamId]?.name;
        if (acq.acquiringTeamId === fromTeamId && fromIsTo) {
          receivedPlayers.push(toCounterpart(career, { playerId: acq.playerId, name: acq.playerName, position: acq.position }));
          if (acq.playerId) known.add(acq.playerId);
        } else if (acq.acquiringTeamId === toTeamId && fromIsFrom) {
          movedTogether.push(toCounterpart(career, { playerId: acq.playerId, name: acq.playerName, position: acq.position }));
          if (acq.playerId) known.add(acq.playerId);
        }
      }
      // 지명권 이동 (같은 날짜 · 같은 구단 쌍)
      for (const pk of career.tradedDraftPicks ?? []) {
        if (pk.acquiredDate !== date) continue;
        const pair = new Set<TeamId>([fromTeamId, toTeamId]);
        if (!pair.has(pk.ownerTeamId) || !pair.has(pk.originalTeamId) || pk.ownerTeamId === pk.originalTeamId) continue;
        const season = pk.targetDraftSeason ? `${pk.targetDraftSeason} ` : '차기 ';
        const label = `${season}신인 드래프트 ${pk.round}R 지명권 → ${KBO_TEAMS[pk.ownerTeamId]?.shortName ?? pk.ownerTeamId}`;
        if (!conditions.includes(label)) conditions.push(label);
      }
      // 단장 트레이드 트랜잭션 로그의 현금·지명권 조건 (선수 이름이 포함된 같은 날 로그)
      for (const log of career.transactionLogs ?? []) {
        if (log.type !== '트레이드' || log.date !== date || !log.detail) continue;
        if (!log.summary.includes(player.name)) continue;
        if (/현금·지명권 이동 없음/.test(log.detail)) continue;
        // 현금 조건만 추출 (지명권은 지명권 이동 기록으로 표시 · 등번호 자동 변경·계약 승계 안내 제외)
        for (const part of log.detail.split(' · ')) {
          const cond = part.trim();
          if (!/현금/.test(cond) || /등번호|승계/.test(cond)) continue;
          if (!conditions.includes(cond)) conditions.push(cond);
        }
      }
    }

    items.push({
      key: `${player.id}-${idx}-${date ?? entry.fromSeason}`,
      date,
      season: entry.fromSeason,
      fromTeamId,
      toTeamId,
      fromTeamLabel: teamLabel(fromTeamId, prev?.teamLabel),
      toTeamLabel: teamLabel(toTeamId, entry.teamLabel),
      receivedPlayers,
      movedTogether,
      conditions,
      isRealHistory,
      note: isRealHistory && receivedPlayers.length === 0 ? entry.note : undefined,
    });
  }

  return items.sort((a, b) => (b.date ?? `${b.season}`).localeCompare(a.date ?? `${a.season}`));
}
