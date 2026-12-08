import { BoxscorePitcherLine, GameRecord, TeamId } from '../types/kbo';

/**
 * 경기 애니메이션(SeriesProgressModal)과 경기 리포트(SeriesReportView)가
 * 100% 동일한 공식 기준으로 하이라이트 배지를 표시하도록 단일 소스로 판정합니다.
 *
 * - 완봉승: 실제 박스스코어에서 단일 투수가 완봉(SHO=1 또는 규정 이닝 완투 무실점 승리) 달성 시에만 인정
 * - 팀 영봉승: 투수 2명 이상이 합작해 무실점 승리한 경우 (개인 '완봉승'과 엄격히 구분)
 * - 끝내기: 강우콜드가 아닌 9회말 이후 홈팀 결승 득점 승리 시에만 인정
 */
export function isOfficialIndividualShutoutWin(
  g: GameRecord,
  pitchers: BoxscorePitcherLine[],
  won: boolean,
  oppRuns: number
): boolean {
  if (!won || oppRuns !== 0 || pitchers.length !== 1) return false;
  const sp = pitchers[0];
  if ((sp.SHO ?? 0) > 0) return true;
  if (g.isCalledGame) {
    return sp.outs >= 15;
  }
  return sp.outs >= 27;
}

export function isOfficialCompleteGame(
  g: GameRecord,
  pitchers: BoxscorePitcherLine[]
): boolean {
  if (pitchers.length !== 1) return false;
  const sp = pitchers[0];
  if ((sp.CG ?? 0) > 0) return true;
  if (g.isCalledGame) {
    const minOuts = g.calledGameInning === 5 ? 12 : 15;
    return sp.outs >= minOuts;
  }
  return sp.outs >= 24;
}

export function isOfficialWalkoffGame(g: GameRecord): boolean {
  if (g.isDraw || g.isCalledGame) return false;
  if (g.homeRuns <= g.awayRuns) return false;
  const homeInn = g.innings?.home ?? [];
  const awayInn = g.innings?.away ?? [];
  if (homeInn.length < 9 || homeInn.length !== awayInn.length) return false;
  const lastHome = homeInn[homeInn.length - 1];
  if (typeof lastHome !== 'number' || lastHome <= 0) return false;
  return g.homeRuns - lastHome <= g.awayRuns;
}

export function classifyGameHighlights(
  g: GameRecord,
  playerTeamId: TeamId,
  options?: { includeRivalry?: boolean }
): string[] {
  const badges: string[] = [];
  const includeRivalry = options?.includeRivalry !== false;
  const isPlayerHome = g.homeTeam === playerTeamId;
  const isPlayerAway = g.awayTeam === playerTeamId;
  const isPlayerInGame = isPlayerHome || isPlayerAway;

  const winnerTeam = !g.isDraw ? g.winner : null;
  const focusIsHome = isPlayerInGame ? isPlayerHome : winnerTeam === g.homeTeam;
  const focusRuns = focusIsHome ? g.homeRuns : g.awayRuns;
  const oppRuns = focusIsHome ? g.awayRuns : g.homeRuns;
  const focusWon = isPlayerInGame
    ? !g.isDraw && focusRuns > oppRuns
    : Boolean(winnerTeam);

  const focusPitchers = focusIsHome
    ? (g.boxscore?.homePitchers ?? [])
    : (g.boxscore?.awayPitchers ?? []);

  if (g.isCalledGame && g.calledGameInning) {
    badges.push(`${g.calledGameInning}회 ${g.calledGameReason ?? '강우콜드'}`);
  }
  if (g.extraInnings && g.extraInnings > 9) {
    badges.push(`연장 ${g.extraInnings}회`);
  }

  const hasPG = focusWon && focusPitchers.some((p) => (p.PG ?? 0) > 0);
  const hasNH = focusWon && focusPitchers.some((p) => (p.NH ?? 0) > 0);
  const hasSHO = isOfficialIndividualShutoutWin(g, focusPitchers, focusWon, oppRuns);
  const hasCG = isOfficialCompleteGame(g, focusPitchers);

  if (hasPG) {
    badges.push('퍼펙트게임!');
  } else if (hasNH) {
    badges.push('노히트노런!');
  } else if (hasSHO) {
    badges.push('완봉승');
  } else if (focusWon && oppRuns === 0) {
    badges.push(focusPitchers.length > 1 ? '팀 영봉승' : '영봉승');
  } else if (hasCG && focusWon) {
    badges.push('완투승');
  } else if (focusWon && focusRuns - oppRuns >= 6) {
    badges.push(`${focusRuns - oppRuns}점차 대승`);
  }

  if (isOfficialWalkoffGame(g)) {
    if (isPlayerInGame) {
      badges.push(isPlayerHome ? '끝내기 승리!' : '끝내기 패배');
    } else {
      badges.push('끝내기 승리!');
    }
  }

  if (includeRivalry && g.isRivalryGame) {
    badges.push('라이벌전');
  }

  return badges;
}

export function formatPitcherDecisionBadge(pt: BoxscorePitcherLine): string {
  if ((pt.PG ?? 0) > 0) return '퍼펙트';
  if ((pt.NH ?? 0) > 0) return '노히트';
  if ((pt.SHO ?? 0) > 0) return '완봉승';
  if ((pt.CG ?? 0) > 0) {
    if (pt.W) return '완투승';
    if (pt.L) return '완투패';
    return '완투';
  }
  if (pt.W) return '승';
  if (pt.L) return '패';
  if (pt.SV) return '세';
  if (pt.HLD) return '홀';
  return '—';
}
