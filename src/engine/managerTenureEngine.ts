import type { CareerSave, GameRecord, TeamId } from '../types/kbo';

/**
 * 감독 재임 기록 (시즌 중 감독 교체 시 "현 감독 체제" 성적만으로 경질 위기를 판단하기 위함)
 * - 감독 ID가 바뀌면 그 시점의 팀 정규시즌 경기 수를 시작점으로 기록합니다.
 */
export interface ManagerTenureRecord {
  managerId: string;
  managerName: string;
  season: number;
  /** 선임 시점까지 치른 팀 정규시즌 경기 수 */
  startTeamGames: number;
}

function teamRegularGames(ledger: readonly GameRecord[], teamId: TeamId): GameRecord[] {
  return ledger
    .filter((g) => g.round < 1000 && (g.awayTeam === teamId || g.homeTeam === teamId))
    .sort((a, b) => (a.date === b.date ? a.round - b.round : a.date < b.date ? -1 : 1));
}

/** 각 구단 현 감독의 재임 시작점을 동기화 (감독이 바뀐 구단만 갱신 · 멱등) */
export function syncManagerTenuresInPlace(career: CareerSave): void {
  const tenures = (career.managerTenures ??= {});
  for (const [tid, staff] of Object.entries(career.coaches ?? {}) as [TeamId, CareerSave['coaches'][TeamId]][]) {
    const mgr = staff?.find((c) => c.role === '감독');
    if (!mgr) continue;
    const rec = tenures[tid];
    if (rec && rec.managerId === mgr.id) continue;
    const games = teamRegularGames(career.gamesLedger ?? [], tid);
    let startTeamGames = games.length;
    if (!rec) {
      // 재임 기록이 없던 기존 세이브: 이번 시즌 교체 기록이 있으면 교체일 이전 경기 수, 없으면 시즌 시작(기존 감독)부터
      const firing = (career.managerFirings ?? []).find(
        (f) => f.teamId === tid && f.season === career.season && f.newManagerName === mgr.name
      );
      if (firing) startTeamGames = games.filter((g) => g.date < firing.date).length;
      else if (mgr.isIncumbent === false && (career.firedManagerTeamsThisSeason ?? []).includes(tid)) {
        startTeamGames = games.length;
      } else startTeamGames = 0;
    }
    tenures[tid] = { managerId: mgr.id, managerName: mgr.name, season: career.season, startTeamGames };
  }
}

/** 현 감독 체제 정규시즌 성적 (감독 교체 직후 · 미동기화 상태면 0경기) */
export function getCurrentManagerRecord(
  career: CareerSave,
  teamId: TeamId
): { games: number; wins: number; losses: number; pct: number } {
  const mgr = career.coaches?.[teamId]?.find((c) => c.role === '감독');
  const rec = career.managerTenures?.[teamId];
  const games = teamRegularGames(career.gamesLedger ?? [], teamId);
  let start = 0;
  if (mgr && rec) {
    if (rec.managerId !== mgr.id) start = games.length;
    else if (rec.season === career.season) start = rec.startTeamGames;
  }
  const mine = games.slice(Math.min(start, games.length));
  let wins = 0;
  let losses = 0;
  for (const g of mine) {
    const my = g.homeTeam === teamId ? g.homeRuns : g.awayRuns;
    const opp = g.homeTeam === teamId ? g.awayRuns : g.homeRuns;
    if (my > opp) wins++;
    else if (my < opp) losses++;
  }
  return { games: mine.length, wins, losses, pct: wins + losses > 0 ? wins / (wins + losses) : 0.5 };
}
