import {
  CORPORATE_SPONSORS,
  DEFAULT_ACTIVE_SPEND_IDS,
  DEFAULT_INVESTMENTS,
  getTeamSponsorChoices,
  TEAM_STARTING_CASH_BILLION,
} from '../data/financesData';
import { getActiveTeamIds, KBO_TEAMS } from '../data/kboTeams';
import {
  CareerSave,
  ClubFinancialHealthGrade,
  ClubFinancialSnapshot,
  GameRecord,
  SponsorContract,
  TeamId,
} from '../types/kbo';
import { computeClubFranchiseMerchandise } from './franchiseStarEngine';
import { isMilitaryServing } from './militaryEngine';
import { computeSalaryCapSummary } from './salaryCapEngine';
import { getEffectiveTeamStadium } from './stadiumCustomEngine';
import { computeStandings } from './stats';

type ClubSalaryCapSummary = ReturnType<typeof computeSalaryCapSummary>;

const OWNER_BUDGET_CAP_BY_TEAM: Record<TeamId, number> = {
  LG: 155,
  삼성: 148,
  SSG: 146,
  KIA: 145,
  한화: 144,
  롯데: 142,
  두산: 136,
  KT: 132,
  NC: 124,
  키움: 105,
  신생: 150,
};

export interface ClubFinancialStatusRow {
  teamId: TeamId;
  isPlayerTeam: boolean;
  cashBalanceBillion: number;
  /** 사용자 구단 초기 자금 미편성(null) 여부 */
  cashUnallocated?: boolean;
  ownerBudgetCapBillion: number;
  seasonRevenueBillion: number;
  seasonExpenseBillion: number;
  seasonNetBillion: number;
  ticketRevenueBillion: number;
  uniformRevenueBillion: number;
  sponsorRevenueBillion: number;
  payrollExpenseBillion: number;
  operatingExpenseBillion: number;
  domesticPayrollBillion: number;
  foreignPayrollBillion: number;
  coachPayrollBillion: number;
  totalAnnualPayrollBillion: number;
  salaryCap: ClubSalaryCapSummary;
  sponsorName: string;
  popularity: number;
  winPct: number | null;
  gamesPlayed: number;
  healthGrade: ClubFinancialHealthGrade;
  healthSummary: string;
}

function round2(n: number): number {
  return Number(n.toFixed(2));
}

function round3(n: number): number {
  return Number(n.toFixed(3));
}

export function resolveClubAnnualPayrollBreakdown(
  career: CareerSave,
  teamId: TeamId
): {
  domesticPayrollBillion: number;
  foreignPayrollBillion: number;
  coachPayrollBillion: number;
  totalAnnualPayrollBillion: number;
} {
  let domestic = 0;
  let foreign = 0;
  for (const p of Object.values(career.players)) {
    if (
      p.teamId !== teamId ||
      p.rosterTier === '은퇴' ||
      p.rosterTier === '해외이적' ||
      p.rosterTier === '제외후보' ||
      p.rosterTier === 'FA' ||
      isMilitaryServing(p.militaryStatus)
    ) {
      continue;
    }
    const annBillion =
      p.contract.currency === 'USD'
        ? ((p.contract.annualSalary || 0) * 1350) / 100_000_000
        : p.contract.annualSalary || 0;
    if (p.category === '국내') {
      domestic += annBillion;
    } else {
      foreign += annBillion;
    }
  }
  const coaches = (career.coaches[teamId] ?? []).reduce(
    (sum, c) => sum + (c.annualSalaryBillion ?? 0),
    0
  );
  return {
    domesticPayrollBillion: round2(domestic),
    foreignPayrollBillion: round2(foreign),
    coachPayrollBillion: round2(coaches),
    totalAnnualPayrollBillion: round2(domestic + foreign + coaches),
  };
}

function resolveAiClubSponsorContract(career: CareerSave, teamId: TeamId): SponsorContract {
  const name = career.otherClubSponsors?.[teamId];
  if (name) {
    const exact = CORPORATE_SPONSORS.find((s) => s.name === name);
    if (exact) return exact;
  }
  const choices = getTeamSponsorChoices(teamId);
  return choices[0] ?? CORPORATE_SPONSORS[0];
}

function buildUserClubMirrorSnapshot(career: CareerSave): ClubFinancialSnapshot {
  const tid = career.playerTeamId;
  const f = career.finances;
  const cash = f.cashBalanceBillion ?? TEAM_STARTING_CASH_BILLION[tid] ?? 150;
  const rev = f.seasonRevenueBillion ?? 0;
  const exp = f.seasonExpenseBillion ?? 0;
  const ticket = f.ticketRevenueBillion ?? 0;
  const uniform = f.uniformRevenueBillion ?? 0;
  const sponsor = f.sponsorRevenueBillion ?? 0;
  const payroll = (f.payrollPaidBillion ?? 0) + (f.deadMoneyPaidBillion ?? 0) + (f.incentivePaidBillion ?? 0);
  const operating =
    (f.operatingExpenseBillion ?? 0) +
    (f.travelExpenseBillion ?? 0) +
    (f.merchCogsBillion ?? 0);
  return {
    teamId: tid,
    cashBalanceBillion: round2(cash),
    ownerBudgetCapBillion: round2(f.ownerBudgetCapBillion ?? OWNER_BUDGET_CAP_BY_TEAM[tid] ?? 135),
    seasonRevenueBillion: round2(rev),
    seasonExpenseBillion: round2(exp),
    seasonNetBillion: round2(rev - exp),
    ticketRevenueBillion: round2(ticket),
    uniformRevenueBillion: round2(uniform),
    sponsorRevenueBillion: round2(sponsor),
    payrollExpenseBillion: round2(payroll),
    operatingExpenseBillion: round2(operating),
    lastUpdatedSeason: career.season,
  };
}

/**
 * 10개 구단 재정 상태 스냅샷 초기화 및 기존 세이브 보정
 */
export function ensureClubFinancesInPlace(career: CareerSave): void {
  if (!career.clubFinances) {
    career.clubFinances = {};
  }

  // 사용자 구단은 항상 career.finances와 정확히 동기화
  career.clubFinances[career.playerTeamId] = buildUserClubMirrorSnapshot(career);

  const standings = computeStandings(career.gamesLedger, getActiveTeamIds(career));
  const standingsByTeam = new Map(standings.map((row) => [row.teamId, row]));

  for (const tid of getActiveTeamIds(career)) {
    if (tid === career.playerTeamId) continue;
    const existing = career.clubFinances[tid];
    if (existing) {
      if (!Number.isFinite(existing.cashBalanceBillion)) {
        existing.cashBalanceBillion = TEAM_STARTING_CASH_BILLION[tid] ?? 150;
      }
      if (!Number.isFinite(existing.ownerBudgetCapBillion)) {
        existing.ownerBudgetCapBillion = OWNER_BUDGET_CAP_BY_TEAM[tid] ?? 135;
      }
      continue;
    }

    const teamInfo = KBO_TEAMS[tid];
    const teamState = career.teams[tid];
    const baseCash = TEAM_STARTING_CASH_BILLION[tid] ?? 150;
    const ownerCap = OWNER_BUDGET_CAP_BY_TEAM[tid] ?? 135;
    const standing = standingsByTeam.get(tid);
    const totalRegGames = Math.max(1, career.totalRegularGames || 144);
    const homeGamesSeason = Math.max(1, Math.round(totalRegGames / 2));
    const seriesPerSeason = Math.max(1, Math.round(totalRegGames / 3));
    const played = standing?.games ?? Math.min(totalRegGames, career.gamesPlayed ?? 0);
    const progress = Math.min(1, Math.max(0, played / totalRegGames));
    const winPct = standing && standing.games > 0 ? standing.pct : 0.5;
    const pop = teamState?.popularity ?? 70;
    const demand = teamInfo.ticketDemandMultiplier ?? 1.0;
    const sponsor = resolveAiClubSponsorContract(career, tid);
    const payroll = resolveClubAnnualPayrollBreakdown(career, tid).totalAnnualPayrollBillion;

    // 기존 중반 세이브 첫 로드 시 당해 시즌 진행률에 비례한 현실적 추정치로 시드
    const stadiumCap = getEffectiveTeamStadium(career, tid).capacity;
    const estHomeSpectatorsPerGame = stadiumCap * (0.58 + (winPct - 0.5) * 0.28) * demand;
    const estFullTicket =
      (estHomeSpectatorsPerGame * teamInfo.ticketPriceAvg * homeGamesSeason * 0.56 * 0.72) / 100_000_000 +
      (estHomeSpectatorsPerGame * 0.85 * 18000 * homeGamesSeason * 0.56 * 0.28) / 100_000_000 +
      (estHomeSpectatorsPerGame * 4500 * homeGamesSeason) / 100_000_000;
    const estFullUniform =
      ((130 + pop * 2.0) * demand * 0.94 * totalRegGames * 135000) / 100_000_000 +
      computeClubFranchiseMerchandise(career, tid).perSeriesBillion * 0.52 * seriesPerSeason;
    const estFullSponsor =
      sponsor.signingBonusBillion / Math.max(1, sponsor.contractYears || 2) +
      sponsor.perSeriesBonusBillion * seriesPerSeason +
      Math.round(winPct * totalRegGames) * sponsor.winBonusBillion +
      (sponsor.attendanceBonusBillion ?? 0) * (winPct >= 0.52 ? 22 : 10);

    const ticketRev = round2(estFullTicket * progress);
    const uniformRev = round2(estFullUniform * progress);
    const sponsorRev = round2(estFullSponsor * progress);
    const seasonRev = round2(ticketRev + uniformRev + sponsorRev);

    const estFullOp =
      Math.max(1.35, teamInfo.operatingCostPerSeriesBillion * 1.12) * seriesPerSeason +
      homeGamesSeason * 0.14;
    const operatingExp = round2(estFullOp * progress + uniformRev * 0.56);
    const payrollExp = round2(Math.max(25.6, payroll) * progress);
    const seasonExp = round2(operatingExp + payrollExp);
    const seasonNet = round2(seasonRev - seasonExp);

    // 다년차 기존 세이브인 경우 소폭의 누적 흑자/적자 반영
    const priorSeasons = Math.max(0, career.season - 2027);
    const priorAnnualDrift = round2((estFullTicket + estFullUniform + estFullSponsor - estFullOp - estFullUniform * 0.56 - payroll) * 0.35);
    const carriedCash = round2(
      Math.max(25, Math.min(360, baseCash + priorSeasons * priorAnnualDrift + seasonNet))
    );

    career.clubFinances[tid] = {
      teamId: tid,
      cashBalanceBillion: carriedCash,
      ownerBudgetCapBillion: ownerCap,
      seasonRevenueBillion: seasonRev,
      seasonExpenseBillion: seasonExp,
      seasonNetBillion: seasonNet,
      ticketRevenueBillion: ticketRev,
      uniformRevenueBillion: uniformRev,
      sponsorRevenueBillion: sponsorRev,
      payrollExpenseBillion: payrollExp,
      operatingExpenseBillion: operatingExp,
      lastUpdatedSeason: career.season,
    };
  }
}

/**
 * 매 시리즈/경기 시뮬레이션 직후 AI 9개 구단의 실시간 재정 정산 + 사용자 구단 미러 갱신
 * - 사용자 구단(simulator.ts)과 동일한 구장 정산·부대수익·유니폼·운영비·구장유지비 기준 적용
 */
export function updateClubFinancesForSeriesInPlace(
  career: CareerSave,
  seriesGames: GameRecord[],
  seriesFraction: number,
  completedWholeSeries: boolean,
  stadiumSettlementByGameId?: Map<
    string,
    { clubTicketShareBillion: number; clubAncillaryRevenueBillion: number; gameOperatingCostBillion: number }
  >
): void {
  ensureClubFinancesInPlace(career);

  // 사용자 구단은 simulator에서 이미 career.finances에 반영 완료 → 미러만 갱신
  career.clubFinances![career.playerTeamId] = buildUserClubMirrorSnapshot(career);

  if (seriesGames.length === 0 || seriesFraction <= 0) return;

  const totalScheduleSeries = Math.max(48, career.schedule?.length || 48);
  const payrollInstallmentsPerSeason = Math.max(8, Math.floor(totalScheduleSeries / 6));
  const isPayrollMonth = completedWholeSeries && career.currentSeriesIndex % 6 === 0;

  for (const tid of getActiveTeamIds(career)) {
    if (tid === career.playerTeamId) continue;
    const snap = career.clubFinances![tid];
    if (!snap) continue;

    const teamInfo = KBO_TEAMS[tid];
    const teamState = career.teams[tid];
    const pop = teamState?.popularity ?? 70;
    const demand = teamInfo.ticketDemandMultiplier ?? 1.0;
    const sponsor = resolveAiClubSponsorContract(career, tid);

    // 구단 예산 규모 기반 AI 현실적 시설 투자 수준 (Lv.2~3, 사용자 구단과 동일 계수 적용)
    const budgetCap = snap.ownerBudgetCapBillion ?? OWNER_BUDGET_CAP_BY_TEAM[tid] ?? 135;
    const aiFacilityTier = budgetCap >= 145 ? 3 : budgetCap >= 125 ? 2 : 1;
    const aiStadiumMult = 1 + (aiFacilityTier - 1) * 0.05;
    const aiMarketingMult = 1 + (aiFacilityTier - 1) * 0.07;

    const clubGames = seriesGames.filter((g) => g.homeTeam === tid || g.awayTeam === tid);
    if (clubGames.length === 0) continue;

    const firstTeam = Object.values(career.players).filter(
      (p) => p.teamId === tid && p.rosterTier === '1군'
    );
    const avgFirstAbility =
      firstTeam.length > 0
        ? firstTeam.reduce((s, p) => s + p.ability, 0) / firstTeam.length
        : 74;
    const topStars = [...firstTeam].sort((a, b) => b.ability - a.ability).slice(0, 3);
    const starAvg =
      topStars.length > 0
        ? topStars.reduce((s, p) => s + p.ability, 0) / topStars.length
        : 78;
    const aiStarBoost = Math.max(0.9, Math.min(1.15, starAvg / 80));

    let ticketRev = 0;
    let uniformRev = 0;
    let stadiumOpDelta = 0;
    let homeGames = 0;
    let homeSpectators = 0;
    let wins = 0;
    let awayGames = 0;

    for (const g of clubGames) {
      const isHome = g.homeTeam === tid;
      if (g.winner === tid) wins += 1;
      const hostInfo = KBO_TEAMS[g.homeTeam];
      const hostCapacity = getEffectiveTeamStadium(career, g.homeTeam).capacity;
      const spectators =
        typeof g.attendance === 'number' && g.attendance > 0
          ? g.attendance
          : Math.round(hostCapacity * Math.min(0.95, 0.56 * (hostInfo.ticketDemandMultiplier ?? 1.0)));

      if (isHome) {
        homeGames += 1;
        homeSpectators += spectators;
        const settled = stadiumSettlementByGameId?.get(g.id);
        if (settled) {
          ticketRev +=
            settled.clubTicketShareBillion * aiStadiumMult +
            settled.clubAncillaryRevenueBillion * 0.55;
          stadiumOpDelta += settled.gameOperatingCostBillion;
        } else {
          ticketRev += (spectators * (hostInfo.ticketPriceAvg ?? 18000) * 0.56 * 0.72 * aiStadiumMult) / 100_000_000;
          ticketRev += (spectators * 4500) / 100_000_000;
          stadiumOpDelta += 0.24;
        }
      } else {
        awayGames += 1;
        // 원정 구단 28% 배분
        ticketRev += (spectators * (hostInfo.ticketPriceAvg ?? 18000) * 0.56 * 0.28) / 100_000_000;
      }

      const sponsorMerchMult = 1 + (sponsor.merchBoostPct ?? 0) / 100;
      const baseUnits = (130 + pop * 2.0) * demand * (isHome ? 1.32 : 0.56);
      const unitsSold = Math.round(baseUnits * aiMarketingMult * sponsorMerchMult * aiStarBoost);
      uniformRev += (unitsSold * 135000) / 100_000_000;
    }

    const franchiseMerchDelta =
      computeClubFranchiseMerchandise(career, tid).perSeriesBillion * 0.52 * seriesFraction;
    const totalUniformRev = round3(uniformRev + franchiseMerchDelta);

    const teamCapacity = getEffectiveTeamStadium(career, tid).capacity;
    const avgHomeOcc =
      homeGames > 0 && teamCapacity > 0
        ? homeSpectators / (teamCapacity * homeGames)
        : 0;
    const attBonus = avgHomeOcc >= 0.75 ? (sponsor.attendanceBonusBillion ?? 0) * seriesFraction : 0;
    // 시즌 첫 정산 시 연 환산 메인 스폰서 계약금 선반영 (사용자 스폰서 체결 시점과 동일한 시즌 누적 기준)
    const annualSigningShare = sponsor.signingBonusBillion / Math.max(1, sponsor.contractYears || 2);
    const openingSponsorGrant = snap.sponsorRevenueBillion === 0 ? annualSigningShare : 0;
    const sponsorRev = round3(
      openingSponsorGrant +
        sponsor.perSeriesBonusBillion * seriesFraction +
        wins * sponsor.winBonusBillion +
        attBonus
    );

    const roundedTicket = round3(ticketRev);
    const totalRev = round3(roundedTicket + totalUniformRev + sponsorRev);

    const aiFacilityMaintCost = (aiFacilityTier - 1) * 4 * 0.05;
    const rosterPayrollFactor = Math.max(-0.1, (avgFirstAbility - 74) * 0.08);
    const operatingCost = round3(
      Math.max(1.05, teamInfo.operatingCostPerSeriesBillion * 0.85 + rosterPayrollFactor + aiFacilityMaintCost) *
        seriesFraction
    );
    const roundedStadiumOp = round3(stadiumOpDelta);
    const merchCogs = round3(totalUniformRev * 0.56);
    const travelCost = round3(awayGames * 0.14);
    const opAndCogsTotal = round3(operatingCost + roundedStadiumOp + merchCogs + travelCost);

    let payrollCost = 0;
    if (isPayrollMonth) {
      const annualTotal = resolveClubAnnualPayrollBreakdown(career, tid).totalAnnualPayrollBillion;
      payrollCost = round3(Math.max(2.8, annualTotal / payrollInstallmentsPerSeason));
    }

    const totalExp = round3(opAndCogsTotal + payrollCost);
    const net = round3(totalRev - totalExp);

    snap.ticketRevenueBillion = round2(snap.ticketRevenueBillion + roundedTicket);
    snap.uniformRevenueBillion = round2(snap.uniformRevenueBillion + totalUniformRev);
    snap.sponsorRevenueBillion = round2(snap.sponsorRevenueBillion + sponsorRev);
    snap.operatingExpenseBillion = round2(snap.operatingExpenseBillion + opAndCogsTotal);
    snap.payrollExpenseBillion = round2(snap.payrollExpenseBillion + payrollCost);
    snap.seasonRevenueBillion = round2(snap.seasonRevenueBillion + totalRev);
    snap.seasonExpenseBillion = round2(snap.seasonExpenseBillion + totalExp);
    snap.seasonNetBillion = round2(snap.seasonRevenueBillion - snap.seasonExpenseBillion);
    snap.cashBalanceBillion = round2(Math.max(-80, snap.cashBalanceBillion + net));
    snap.lastUpdatedSeason = career.season;
  }
}

/**
 * 새 시즌 진입 시 10개 구단 시즌 누적 수익/지출 초기화 (보유 현금은 이월)
 */
export function resetClubFinancesForNewSeasonInPlace(
  career: CareerSave,
  nextSeasonNum: number
): void {
  ensureClubFinancesInPlace(career);
  for (const tid of getActiveTeamIds(career)) {
    if (tid === career.playerTeamId) {
      career.clubFinances![tid] = buildUserClubMirrorSnapshot(career);
      career.clubFinances![tid]!.lastUpdatedSeason = nextSeasonNum;
      continue;
    }
    const snap = career.clubFinances![tid];
    if (!snap) continue;
    snap.seasonRevenueBillion = 0;
    snap.seasonExpenseBillion = 0;
    snap.seasonNetBillion = 0;
    snap.ticketRevenueBillion = 0;
    snap.uniformRevenueBillion = 0;
    snap.sponsorRevenueBillion = 0;
    snap.payrollExpenseBillion = 0;
    snap.operatingExpenseBillion = 0;
    snap.lastUpdatedSeason = nextSeasonNum;
  }
}

function classifyClubFinancialHealth(
  cashBillion: number,
  seasonNetBillion: number,
  cap: ClubSalaryCapSummary
): { grade: ClubFinancialHealthGrade; summary: string } {
  if (cashBillion < 50 || (cashBillion < 85 && seasonNetBillion <= -20)) {
    return {
      grade: '긴축',
      summary:
        cap.overCapBillion > 0
          ? '현금 여력 부족 및 경쟁균형세 초과 부담 — 지출 축소 필요'
          : '보유 현금 여력이 낮아 대형 FA·투자 집행에 제약이 큽니다.',
    };
  }
  if (cashBillion < 120 || seasonNetBillion <= -15 || cap.overCapBillion >= 10) {
    return {
      grade: '주의',
      summary:
        cap.overCapBillion > 0
          ? `샐러리캡 초과(+${cap.overCapBillion.toFixed(1)}억) 또는 시즌 적자 관리 필요`
          : '시즌 운영 수지 관리와 보수 통제가 필요한 상태입니다.',
    };
  }
  if (cashBillion >= 220 && seasonNetBillion >= 0 && cap.overCapBillion <= 0) {
    return {
      grade: '풍부',
      summary: '현금 유동성과 샐러리캡 여유가 모두 넉넉해 공격적 전력 보강이 가능합니다.',
    };
  }
  return {
    grade: '안정',
    summary:
      cap.overCapBillion > 0
        ? `현금은 안정적이나 샐러리캡(+${cap.overCapBillion.toFixed(1)}억) 모니터링 필요`
        : '균형 잡힌 현금 흐름과 구단 운영 여력을 유지 중입니다.',
  };
}

/**
 * 타 구단(AI) 현금 거래(트레이드 현금·코치 이적료·웨이버 이적료·FA 계약금/보상금 등)를 clubFinances 원장에 즉시 동기화
 */
export function adjustAiClubFinancesInPlace(
  career: CareerSave,
  teamId: TeamId,
  deltaBillion: number
): void {
  if (teamId === career.playerTeamId || !Number.isFinite(deltaBillion) || deltaBillion === 0) {
    return;
  }
  ensureClubFinancesInPlace(career);
  const snap = career.clubFinances?.[teamId];
  if (!snap) return;
  snap.cashBalanceBillion = Number((snap.cashBalanceBillion + deltaBillion).toFixed(2));
  if (deltaBillion > 0) {
    snap.seasonRevenueBillion = Number((snap.seasonRevenueBillion + deltaBillion).toFixed(2));
  } else {
    snap.seasonExpenseBillion = Number((snap.seasonExpenseBillion + Math.abs(deltaBillion)).toFixed(2));
  }
  snap.seasonNetBillion = Number((snap.seasonRevenueBillion - snap.seasonExpenseBillion).toFixed(2));
  snap.lastUpdatedSeason = career.season;
}

/**
 * 단장 구단 이직 시 이전 구단 재정을 clubFinances에 보존하고 새 구단 재정을 career.finances로 정확히 스왑
 */
export function transferPlayerClubFinancesInPlace(
  career: CareerSave,
  oldTeamId: TeamId,
  newTeamId: TeamId,
  ownerBudgetCapOverride?: number
): void {
  ensureClubFinancesInPlace(career);
  if (oldTeamId === newTeamId) return;

  // 1) 이전 구단의 최신 재정 및 스폰서를 AI 구단 장부로 보존
  career.clubFinances![oldTeamId] = buildUserClubMirrorSnapshot(career);
  if (!career.otherClubSponsors) career.otherClubSponsors = {};
  if (career.finances.sponsor?.name) {
    career.otherClubSponsors[oldTeamId] = career.finances.sponsor.name;
  }

  // 2) 새 구단의 보유 현금·수지·스폰서를 career.finances로 이전
  const targetSnap = career.clubFinances![newTeamId] ?? {
    teamId: newTeamId,
    cashBalanceBillion: TEAM_STARTING_CASH_BILLION[newTeamId] ?? 150,
    ownerBudgetCapBillion: OWNER_BUDGET_CAP_BY_TEAM[newTeamId] ?? 135,
    seasonRevenueBillion: 0,
    seasonExpenseBillion: 0,
    seasonNetBillion: 0,
    ticketRevenueBillion: 0,
    uniformRevenueBillion: 0,
    sponsorRevenueBillion: 0,
    payrollExpenseBillion: 0,
    operatingExpenseBillion: 0,
    lastUpdatedSeason: career.season,
  };
  const nextSponsor = resolveAiClubSponsorContract(career, newTeamId);
  const nextBudget =
    ownerBudgetCapOverride !== undefined
      ? round2(ownerBudgetCapOverride)
      : targetSnap.ownerBudgetCapBillion;

  const newTeamCbExceedStreak = career.competitiveBalance?.clubs?.[newTeamId]?.exceedStreak ?? 0;
  career.playerTeamId = newTeamId;
  career.finances = {
    ...career.finances,
    cashBalanceBillion: round2(targetSnap.cashBalanceBillion),
    startingCashBillion: TEAM_STARTING_CASH_BILLION[newTeamId] ?? 150,
    ownerBudgetCapBillion: nextBudget,
    seasonRevenueBillion: round2(targetSnap.seasonRevenueBillion),
    seasonExpenseBillion: round2(targetSnap.seasonExpenseBillion),
    ticketRevenueBillion: round2(targetSnap.ticketRevenueBillion),
    uniformRevenueBillion: round2(targetSnap.uniformRevenueBillion),
    franchiseMerchRevenueBillion: 0,
    sponsorRevenueBillion: round2(targetSnap.sponsorRevenueBillion),
    payrollPaidBillion: round2(targetSnap.payrollExpenseBillion),
    operatingExpenseBillion: round2(targetSnap.operatingExpenseBillion),
    maintenanceExpenseBillion: 0,
    merchCogsBillion: 0,
    travelExpenseBillion: 0,
    incentivePaidBillion: 0,
    signingBonusPaidBillion: 0,
    optionBonusPaidBillion: 0,
    compensationPaidBillion: 0,
    compensationReceivedBillion: 0,
    deadMoneyPaidBillion: 0,
    postingRevenueBillion: 0,
    luxuryTaxPaidBillion: 0,
    salaryCapExceedStreak: newTeamCbExceedStreak,
    consecutiveDeficitSeasons: 0,
    krwUnpaidBillion: 0,
    usdUnpaid: 0,
    krwCashPaidBillion: 0,
    usdCashPaid: 0,
    obligations: [],
    investments: { ...DEFAULT_INVESTMENTS },
    facilityUpgradeSeasons: {},
    facilityCondition: undefined,
    activeSpendOfferIds: [...DEFAULT_ACTIVE_SPEND_IDS],
    usedSpendOfferIds: [],
    oneTimeSpendSeason: career.season,
    oneTimeSpendSeasonCount: 0,
    oneTimeSpendLastKey: undefined,
    deadMoneyEntries: [...(career.finances.deadMoneyEntries ?? [])],
    spendingFrozenReason:
      targetSnap.cashBalanceBillion < 0
        ? `구단 운영 적자(${targetSnap.cashBalanceBillion.toFixed(1)}억) 발생 — 신규 대형 FA·외국인 지출 제한`
        : null,
    cumulativeDeficitBillion:
      targetSnap.cashBalanceBillion < 0 ? round2(Math.abs(targetSnap.cashBalanceBillion)) : 0,
    sponsor: {
      ...nextSponsor,
      status: '계약중',
      yearsRemaining: Math.max(1, nextSponsor.contractYears || 2),
    },
  };
  career.clubFinances![newTeamId] = buildUserClubMirrorSnapshot(career);
}

/**
 * KBO 10개 구단 전체의 실시간 재정 현황 집계 (재정 화면 · 리그 비교용)
 */
export function computeAllClubsFinancialStatus(career: CareerSave): ClubFinancialStatusRow[] {
  const standings = computeStandings(career.gamesLedger, getActiveTeamIds(career));
  const standingMap = new Map(standings.map((r) => [r.teamId, r]));

  const rows: ClubFinancialStatusRow[] = getActiveTeamIds(career).map((tid) => {
    const isPlayerTeam = tid === career.playerTeamId;
    const cashUnallocated = isPlayerTeam && career.finances.cashBalanceBillion === null;
    const snap = isPlayerTeam
      ? buildUserClubMirrorSnapshot(career)
      : career.clubFinances?.[tid] ?? {
          teamId: tid,
          cashBalanceBillion: TEAM_STARTING_CASH_BILLION[tid] ?? 150,
          ownerBudgetCapBillion: OWNER_BUDGET_CAP_BY_TEAM[tid] ?? 135,
          seasonRevenueBillion: 0,
          seasonExpenseBillion: 0,
          seasonNetBillion: 0,
          ticketRevenueBillion: 0,
          uniformRevenueBillion: 0,
          sponsorRevenueBillion: 0,
          payrollExpenseBillion: 0,
          operatingExpenseBillion: 0,
          lastUpdatedSeason: career.season,
        };

    const payroll = resolveClubAnnualPayrollBreakdown(career, tid);
    const salaryCap = computeSalaryCapSummary(career, tid);
    const standing = standingMap.get(tid);
    const sponsorName = isPlayerTeam
      ? career.finances.sponsor?.status === '만료'
        ? `${career.finances.sponsor.name} (만료)`
        : career.finances.sponsor?.name ?? '미체결'
      : career.otherClubSponsors?.[tid] ?? resolveAiClubSponsorContract(career, tid).name;

    const { grade, summary } = classifyClubFinancialHealth(
      snap.cashBalanceBillion,
      snap.seasonNetBillion,
      salaryCap
    );

    return {
      teamId: tid,
      isPlayerTeam,
      cashBalanceBillion: snap.cashBalanceBillion,
      cashUnallocated,
      ownerBudgetCapBillion: snap.ownerBudgetCapBillion,
      seasonRevenueBillion: snap.seasonRevenueBillion,
      seasonExpenseBillion: snap.seasonExpenseBillion,
      seasonNetBillion: snap.seasonNetBillion,
      ticketRevenueBillion: snap.ticketRevenueBillion,
      uniformRevenueBillion: snap.uniformRevenueBillion,
      sponsorRevenueBillion: snap.sponsorRevenueBillion,
      payrollExpenseBillion: snap.payrollExpenseBillion,
      operatingExpenseBillion: snap.operatingExpenseBillion,
      domesticPayrollBillion: payroll.domesticPayrollBillion,
      foreignPayrollBillion: payroll.foreignPayrollBillion,
      coachPayrollBillion: payroll.coachPayrollBillion,
      totalAnnualPayrollBillion: payroll.totalAnnualPayrollBillion,
      salaryCap,
      sponsorName,
      popularity: career.teams[tid]?.popularity ?? 70,
      winPct: standing && standing.games > 0 ? standing.pct : null,
      gamesPlayed: standing?.games ?? 0,
      healthGrade: grade,
      healthSummary: summary,
    };
  });

  return rows.sort((a, b) => b.cashBalanceBillion - a.cashBalanceBillion);
}
