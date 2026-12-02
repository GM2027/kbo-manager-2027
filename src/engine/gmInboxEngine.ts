import { KBO_TEAMS } from '../data/kboTeams';
import { getRookieDraftScheduleInfo } from './calendarEngine';
import { getTradeWindowStatus } from './deepFranchise';
import { getPendingIncomingTradeOffers } from './incomingTradeEngine';
import { getCurrentCareerDate } from './salaryCapEngine';
import { CareerSave, NewsArticle, TeamId } from '../types/kbo';

export type GmInboxPriority = 'urgent' | 'important' | 'info';

export type GmInboxCategory =
  | '사건·면담'
  | '트레이드·이적'
  | '부상·로스터'
  | 'MLB·해외'
  | '수상·기록'
  | '리그·일정';

export type GmInboxTargetTab =
  | 'home'
  | 'roster'
  | 'contracts'
  | 'news'
  | 'awards'
  | 'draft'
  | 'offseason'
  | 'amateur'
  | 'standings'
  | 'postseason';

export interface GmInboxAction {
  label: string;
  targetTab: GmInboxTargetTab;
  contractsSubTab?: 'contracts' | 'fa' | 'trade' | 'foreign' | 'waiver';
  newsSubTab?: 'news' | 'events' | 'coach' | 'owner';
  playerId?: string;
}

export interface GmInboxMessage {
  id: string;
  date: string;
  priority: GmInboxPriority;
  category: GmInboxCategory;
  sender: string;
  title: string;
  body: string;
  teamId?: TeamId;
  playerId?: string;
  isRead: boolean;
  requiresAction?: boolean;
  badges?: string[];
  action?: GmInboxAction;
  /** 내부 정렬용(높을수록 상단) */
  sortOrder: number;
}

const MAX_READ_INBOX_IDS = 450;

function dateToSortKey(dateStr: string): number {
  const cleaned = (dateStr || '').replace(/[^0-9]/g, '');
  const n = Number(cleaned.slice(0, 8));
  return Number.isFinite(n) ? n : 0;
}

function priorityWeight(p: GmInboxPriority): number {
  if (p === 'urgent') return 3;
  if (p === 'important') return 2;
  return 1;
}

function classifyNewsArticleForInbox(
  n: NewsArticle,
  playerTeamId: TeamId
): {
  include: boolean;
  priority: GmInboxPriority;
  category: GmInboxCategory;
  sender: string;
  action: GmInboxAction;
  badges: string[];
} {
  const isMyTeam = n.teamId === playerTeamId;
  const h = n.headline ?? '';
  const isForeignExport =
    h.includes('[외국인 MLB') || h.includes('[외국인 마이너리그') || n.id.startsWith('news-for-mlb-') || n.id.startsWith('news-for-milb-');
  const isMlbCallupOrPosting =
    n.category === 'MLB소식' || h.includes('포스팅') || h.includes('MLB') || h.includes('마이너리그');
  const isBreakout = h.includes('각성') || h.includes('신드롬') || h.includes('돌풍');
  const isMajorTransaction =
    n.category === '이적·계약' &&
    (isMyTeam ||
      n.isHighlight ||
      h.includes('트레이드') ||
      h.includes('FA') ||
      h.includes('영입') ||
      h.includes('외국인'));
  const isAwardOrMilestone =
    n.category === '수상·이달의선수' ||
    h.includes('MVP') ||
    h.includes('신인왕') ||
    h.includes('골든글러브') ||
    h.includes('우승') ||
    h.includes('노히트') ||
    h.includes('완봉') ||
    h.includes('사이클링') ||
    h.includes('영구결번') ||
    h.includes('통산');
  const isRuleOrWaiverOrMilitary =
    n.category === '국제·병역' || n.category === '규정·웨이버';
  const isClubIncident = n.category === '구단사건';

  // 타구단의 일상적 단신(하이라이트가 아닌 단순 연승/스윕)은 소식함 노이즈 방지를 위해 제외
  if (n.category === '타구단소식' && !n.isHighlight && !isBreakout && !isAwardOrMilestone) {
    return {
      include: false,
      priority: 'info',
      category: '리그·일정',
      sender: '리그 정보팀',
      action: { label: '리그 뉴스 보기', targetTab: 'news', newsSubTab: 'news' },
      badges: [],
    };
  }

  if (n.category === '경기·시리즈' && !isMyTeam && !n.isHighlight && !isAwardOrMilestone) {
    return {
      include: false,
      priority: 'info',
      category: '리그·일정',
      sender: 'KBO 기록위원회',
      action: { label: '리그 뉴스 보기', targetTab: 'news', newsSubTab: 'news' },
      badges: [],
    };
  }

  if (isForeignExport) {
    const isMinor = h.includes('마이너리그') || n.id.startsWith('news-for-milb-');
    return {
      include: true,
      priority: isMyTeam ? 'urgent' : 'important',
      category: 'MLB·해외',
      sender: '해외 스카우트팀',
      action: {
        label: isMyTeam ? '외국인 슬롯 보강 →' : 'MLB·마이너 현황 보기',
        targetTab: isMyTeam ? 'contracts' : 'news',
        contractsSubTab: isMyTeam ? 'foreign' : undefined,
        newsSubTab: isMyTeam ? undefined : 'news',
      },
      badges: [isMinor ? '마이너리그 계약' : 'MLB 메이저 계약', ...(isMyTeam ? ['우리 구단'] : [])],
    };
  }

  if (isMlbCallupOrPosting) {
    return {
      include: true,
      priority: isMyTeam ? 'urgent' : 'important',
      category: 'MLB·해외',
      sender: 'MLB 해외 동향실',
      action: { label: '해외파·MLB 현황 →', targetTab: 'news', newsSubTab: 'news' },
      badges: ['MLB 소식', ...(isMyTeam ? ['우리 구단'] : [])],
    };
  }

  if (isClubIncident) {
    return {
      include: true,
      priority: isMyTeam ? 'important' : 'info',
      category: '사건·면담',
      sender: '구단 홍보·위기관리팀',
      action: { label: '구단 사건실 확인', targetTab: 'news', newsSubTab: 'events' },
      badges: ['구단 사건'],
    };
  }

  if (isAwardOrMilestone) {
    return {
      include: true,
      priority: 'important',
      category: '수상·기록',
      sender: 'KBO 기록·시상위원회',
      action: { label: '뉴스·시상 확인', targetTab: 'news', newsSubTab: 'news' },
      badges: ['수상·대기록', ...(isMyTeam ? ['우리 구단'] : [])],
    };
  }

  if (isMajorTransaction) {
    return {
      include: true,
      priority: isMyTeam || n.isHighlight ? 'important' : 'info',
      category: '트레이드·이적',
      sender: '이적시장 정보팀',
      action: {
        label: '이적·계약 센터 →',
        targetTab: 'contracts',
        contractsSubTab: h.includes('트레이드') ? 'trade' : h.includes('FA') ? 'fa' : 'contracts',
      },
      badges: ['이적·계약', ...(isMyTeam ? ['우리 구단'] : [])],
    };
  }

  if (isRuleOrWaiverOrMilitary) {
    return {
      include: true,
      priority: isMyTeam || n.isHighlight ? 'important' : 'info',
      category: '리그·일정',
      sender: 'KBO 사무국',
      action: {
        label: h.includes('웨이버') ? '웨이버 마켓 →' : '리그 뉴스 확인',
        targetTab: h.includes('웨이버') ? 'contracts' : 'news',
        contractsSubTab: h.includes('웨이버') ? 'waiver' : undefined,
        newsSubTab: h.includes('웨이버') ? undefined : 'news',
      },
      badges: [n.category],
    };
  }

  if (isBreakout) {
    return {
      include: true,
      priority: isMyTeam ? 'important' : 'info',
      category: '수상·기록',
      sender: '전력분석·스카우트팀',
      action: { label: '각성 선수 보기', targetTab: 'news', newsSubTab: 'news' },
      badges: ['스타 각성', ...(isMyTeam ? ['우리 구단'] : [])],
    };
  }

  // 자팀 하이라이트 경기/시리즈 속보
  if (isMyTeam && n.isHighlight) {
    return {
      include: true,
      priority: 'info',
      category: '리그·일정',
      sender: '구단 홍보실',
      action: { label: '뉴스 피드 보기', targetTab: 'news', newsSubTab: 'news' },
      badges: ['우리 구단'],
    };
  }

  return {
    include: false,
    priority: 'info',
    category: '리그·일정',
    sender: '구단 홍보실',
    action: { label: '뉴스 보기', targetTab: 'news', newsSubTab: 'news' },
    badges: [],
  };
}

/**
 * 현재 CareerSave 상태로부터 단장 소식함(GM Inbox) 메시지 목록을 생성합니다.
 * - 긴급/결정 필요 사건(구단 사건, 선수 불만, 트레이드 제안, 보호선수 제출, 시상식, 드래프트, 마감 임박, 주축 부상)을 최우선 노출
 * - 중요 리그 속보(외국인 MLB/마이너 계약, 포스팅, 대형 FA/트레이드, 수상/대기록, 코치 건의, 스타 각성 등) 자동 수집
 * - 읽음 상태(career.readInboxIds) 반영
 */
export function buildGmInboxMessages(career: CareerSave): GmInboxMessage[] {
  const readSet = new Set(career.readInboxIds ?? []);
  const todayIso = getCurrentCareerDate(career).isoDate;
  const myTeamId = career.playerTeamId;
  const messages: GmInboxMessage[] = [];
  const seenIds = new Set<string>();

  const pushMsg = (msg: Omit<GmInboxMessage, 'isRead' | 'sortOrder'>, orderBoost = 0) => {
    if (seenIds.has(msg.id)) return;
    seenIds.add(msg.id);
    const isRead = readSet.has(msg.id);
    const dateKey = dateToSortKey(msg.date);
    const sortOrder =
      (msg.requiresAction ? 10_000_000_000 : 0) +
      (!isRead ? 1_000_000_000 : 0) +
      priorityWeight(msg.priority) * 100_000_000 +
      dateKey +
      orderBoost;
    messages.push({ ...msg, isRead, sortOrder });
  };

  // 1) 미해결 구단 긴급 사건
  for (const ev of career.clubEvents ?? []) {
    if (ev.resolved) continue;
    pushMsg(
      {
        id: `inbox-event-${ev.id}`,
        date: ev.date || todayIso,
        priority: 'urgent',
        category: '사건·면담',
        sender: '구단 프런트 비상대책실',
        title: `[결정 필요] ${ev.title}`,
        body: `${ev.description}\n\n단장님의 즉각적인 대응 선택이 필요합니다. 구단 사건실에서 대응 방안을 결정해 주세요.`,
        teamId: myTeamId,
        requiresAction: true,
        badges: ['구단 사건', ev.type],
        action: { label: '사건 대응하기 →', targetTab: 'news', newsSubTab: 'events' },
      },
      500
    );
  }

  // 2) 미해결 선수 불만·면담 요청
  for (const c of career.complaints ?? []) {
    if (c.resolved) continue;
    const pl = career.players[c.playerId];
    if (
      !pl ||
      pl.teamId !== myTeamId ||
      pl.rosterTier === '은퇴' ||
      pl.rosterTier === '해외이적' ||
      pl.rosterTier === 'FA' ||
      pl.rosterTier === '제외후보'
    ) {
      continue;
    }
    pushMsg(
      {
        id: `inbox-complaint-${c.id}`,
        date: c.createdDate || todayIso,
        priority: 'urgent',
        category: '사건·면담',
        sender: `${pl.name} (${pl.position}) · 선수 면담실`,
        title: `[선수 면담 요청] ${pl.name}, ${c.reason} 불만 제기`,
        body: `${pl.name}(${pl.position} · OVR ${pl.ability}) 선수가 단장실 면담을 요청했습니다.\n\n"${c.message}"\n\n방치할 경우 사기 저하 및 재계약 난항이 발생할 수 있습니다.`,
        teamId: myTeamId,
        playerId: pl.id,
        requiresAction: true,
        badges: ['면담 요청', c.reason, c.severity],
        action: { label: '선수 면담 열기 →', targetTab: 'news', newsSubTab: 'events' },
      },
      450
    );
  }

  // 3) 도착한 타 구단 트레이드 제안
  for (const offer of getPendingIncomingTradeOffers(career)) {
    const fromTeam = KBO_TEAMS[offer.fromTeamId]?.shortName ?? offer.fromTeamId;
    const reqNames = offer.requestPlayerIds
      .map((id) => career.players[id]?.name ?? id)
      .join(', ');
    const offNames = offer.offerPlayerIds
      .map((id) => career.players[id]?.name ?? id)
      .join(', ');
    const pickNote = offer.offerDraftPickRound ? ` + ${offer.offerDraftPickRound}R 지명권` : '';
    pushMsg(
      {
        id: `inbox-trade-offer-${offer.id}`,
        date: offer.createdDate || todayIso,
        priority: 'urgent',
        category: '트레이드·이적',
        sender: `${KBO_TEAMS[offer.fromTeamId]?.name ?? fromTeam} 단장실`,
        title: `[트레이드 제안 도착] ${fromTeam}, ${reqNames || '선수'} 영입 문의`,
        body: `${fromTeam} 단장실에서 공식 트레이드 제안서를 보내왔습니다.\n\n• 상대 요청: ${reqNames || '-'}\n• 상대 제시: ${offNames || '-'}${offer.offerCashBillion ? ` + 현금 ${offer.offerCashBillion}억` : ''}${pickNote}\n• 사유: ${offer.reason}\n\n트레이드 센터에서 수락, 거절 또는 역제안을 진행하세요.`,
        teamId: offer.fromTeamId,
        requiresAction: true,
        badges: ['트레이드 제안', fromTeam],
        action: { label: '트레이드 제안 확인 →', targetTab: 'contracts', contractsSubTab: 'trade' },
      },
      480
    );
  }

  // 4) FA 보호선수 20/25인 명단 제출 대기
  if (career.pendingFaProtection) {
    const pfa = career.pendingFaProtection;
    const playerName = pfa.signedPlayerName || career.players[pfa.signedPlayerId]?.name || 'FA 영입 선수';
    const origTeam = KBO_TEAMS[pfa.fromTeamId]?.shortName ?? pfa.fromTeamId;
    pushMsg(
      {
        id: `inbox-fa-protect-${pfa.signedPlayerId}-${career.season}`,
        date: pfa.contractApprovedDate || todayIso,
        priority: 'urgent',
        category: '트레이드·이적',
        sender: 'KBO 사무국 · FA 위원회',
        title: `[긴급 제출] ${playerName} FA 보상 보호선수 ${pfa.protectionLimit}인 명단 제출`,
        body: `${origTeam} 출신 FA ${playerName}(${pfa.faGrade}등급) 영입에 따른 보상 절차로 보호선수 ${pfa.protectionLimit}인 명단을 제출해야 합니다.${pfa.submissionDeadlineDate ? ` (제출 마감: ${pfa.submissionDeadlineDate})` : ''}`,
        teamId: myTeamId,
        requiresAction: true,
        badges: ['FA 보호선수', `${pfa.faGrade}등급`],
        action: { label: '보호선수 제출 →', targetTab: 'contracts', contractsSubTab: 'fa' },
      },
      490
    );
  }

  // 5) KBO 정규시즌 시상식 대기
  if (career.pendingAwardsCeremonySeason === career.season) {
    pushMsg(
      {
        id: `inbox-awards-ceremony-${career.season}`,
        date: todayIso,
        priority: 'urgent',
        category: '수상·기록',
        sender: 'KBO 공식 시상식 조직위원회',
        title: `[시상식 초대] ${career.season} KBO 공식 시상식이 열렸습니다`,
        body: `${career.season}시즌 정규시즌 MVP, 신인왕, 골든글러브 및 부문별 타이틀 수상자가 발표됩니다. 시상식을 확인하고 오프시즌을 시작하세요.`,
        teamId: myTeamId,
        requiresAction: true,
        badges: ['KBO 시상식', `${career.season}시즌`],
        action: { label: '시상식 입장 →', targetTab: 'awards' },
      },
      470
    );
  }

  // 6) KBO 신인 드래프트 개시 알림
  const draftInfo = getRookieDraftScheduleInfo(career);
  if (draftInfo.isOpen && !career.draftState.completed) {
    pushMsg(
      {
        id: `inbox-draft-open-${career.draftState.season}`,
        date: todayIso,
        priority: 'urgent',
        category: '리그·일정',
        sender: '구단 스카우트팀',
        title: `[드래프트 개시] ${career.draftState.season} KBO 신인 드래프트 지명 대기`,
        body: `신인 드래프트 지명 창구가 열렸습니다(${draftInfo.formattedDate}). 구단의 미래를 책임질 유망주를 지명해 주세요.`,
        teamId: myTeamId,
        requiresAction: true,
        badges: ['신인 드래프트'],
        action: { label: '드래프트실 입장 →', targetTab: 'draft' },
      },
      460
    );
  }

  // 7) KBO 트레이드 마감 임박 (D-7 이내)
  const tradeWindow = getTradeWindowStatus(career);
  if (
    career.phase === 'REGULAR_SEASON' &&
    tradeWindow.isOpen &&
    tradeWindow.daysUntilDeadline !== null &&
    tradeWindow.daysUntilDeadline <= 7
  ) {
    const dLabel =
      tradeWindow.daysUntilDeadline === 0 ? 'D-Day (오늘 마감)' : `D-${tradeWindow.daysUntilDeadline}`;
    pushMsg(
      {
        id: `inbox-trade-deadline-${career.season}-${tradeWindow.daysUntilDeadline <= 2 ? 'final' : 'week'}`,
        date: todayIso,
        priority: 'urgent',
        category: '트레이드·이적',
        sender: '구단 운영팀',
        title: `[마감 임박] KBO 트레이드 마감 ${dLabel} (${tradeWindow.deadlineIsoDate})`,
        body: `8월 1일부터 한국시리즈 종료 시까지 트레이드가 전면 금지됩니다. 우승 승부수 또는 리빌딩 트레이드가 필요하다면 마감 전 마무리하세요.`,
        teamId: myTeamId,
        badges: ['트레이드 마감', dLabel],
        action: { label: '트레이드 센터 →', targetTab: 'contracts', contractsSubTab: 'trade' },
      },
      400
    );
  }

  // 8) 자팀 선수 부상 리포트
  for (const p of Object.values(career.players)) {
    if (
      p.teamId !== myTeamId ||
      !p.injury ||
      p.rosterTier === '은퇴' ||
      p.rosterTier === '해외이적' ||
      p.rosterTier === 'FA' ||
      p.rosterTier === '제외후보'
    ) {
      continue;
    }
    const inj = p.injury;
    const isKeyOrFirst = p.rosterTier === '1군' || p.ability >= 76 || inj.daysRemaining >= 14;
    pushMsg(
      {
        id: `inbox-injury-${inj.id || `${career.season}-${p.id}-${inj.description}`}`,
        date: inj.occurredDate || todayIso,
        priority: isKeyOrFirst ? 'urgent' : 'important',
        category: '부상·로스터',
        sender: '구단 메디컬 · 의무팀',
        title: `[부상 리포트] ${p.name}(${p.position}) ${inj.description} — 복귀까지 약 ${inj.daysRemaining}일`,
        body: `${p.rosterTier} 소속 ${p.name}(${p.position} · OVR ${p.ability}) 선수가 '${inj.description}'(${inj.severity}) 부상으로 이탈했습니다. 예상 회복 기간은 약 ${inj.daysRemaining}일이며, 필요 시 엔트리 말소 및 대체 콜업을 검토해 주세요.`,
        teamId: myTeamId,
        playerId: p.id,
        badges: ['부상 이탈', inj.severity, `${inj.daysRemaining}일`],
        action: {
          label: '선수 상태 확인 →',
          targetTab: 'roster',
          playerId: p.id,
        },
      },
      isKeyOrFirst ? 360 : 220
    );
  }

  // 9) 코칭스태프 1·2군 교체 건의
  for (const rep of career.coachSwapReports ?? []) {
    if (rep.applied) continue;
    pushMsg(
      {
        id: `inbox-coach-swap-${rep.id}`,
        date: todayIso,
        priority: 'important',
        category: '부상·로스터',
        sender: `${rep.coachName} (${rep.coachRole})`,
        title: `[코치 건의] ${rep.recommendedPlayerName} 콜업 / ${rep.slumpingPlayerName} 말소 추천`,
        body: `${rep.coachRole} ${rep.coachName} 코치가 컨디션 및 전력 데이터를 바탕으로 1·2군 로스터 교체를 건의했습니다.\n\n사유: ${rep.reason}`,
        teamId: myTeamId,
        requiresAction: true,
        badges: ['코치 보고', rep.coachRole],
        action: { label: '코치 보고 확인 →', targetTab: 'news', newsSubTab: 'coach' },
      },
      300
    );
  }

  // 10) 중요 리그·구단 뉴스 피드 (최근 시즌 중심, 최대 45건)
  const relevantNews = (career.newsFeed ?? []).filter((n) =>
    career.phase === 'OFFSEASON'
      ? n.season === career.season || n.season === career.season + 1
      : n.season === career.season
  );

  let addedNews = 0;
  for (const n of relevantNews) {
    if (addedNews >= 45) break;
    const classified = classifyNewsArticleForInbox(n, myTeamId);
    if (!classified.include) continue;
    pushMsg(
      {
        id: `inbox-news-${n.id}`,
        date: n.date || todayIso,
        priority: classified.priority,
        category: classified.category,
        sender: classified.sender,
        title: n.headline,
        body: n.body,
        teamId: n.teamId,
        badges: classified.badges,
        action: classified.action,
      },
      addedNews === 0 ? 50 : 0
    );
    addedNews++;
  }

  messages.sort((a, b) => b.sortOrder - a.sortOrder);
  return messages;
}

export function getGmInboxSummary(messages: GmInboxMessage[]): {
  total: number;
  unreadCount: number;
  urgentUnreadCount: number;
  importantUnreadCount: number;
  actionRequiredCount: number;
} {
  let unreadCount = 0;
  let urgentUnreadCount = 0;
  let importantUnreadCount = 0;
  let actionRequiredCount = 0;
  for (const m of messages) {
    if (!m.isRead) {
      unreadCount++;
      if (m.priority === 'urgent') urgentUnreadCount++;
      else if (m.priority === 'important') importantUnreadCount++;
    }
    if (m.requiresAction) actionRequiredCount++;
  }
  return {
    total: messages.length,
    unreadCount,
    urgentUnreadCount,
    importantUnreadCount,
    actionRequiredCount,
  };
}

export function markInboxMessagesRead(career: CareerSave, ids: string[]): CareerSave {
  if (ids.length === 0) return career;
  const existing = career.readInboxIds ?? [];
  const merged = Array.from(new Set([...ids, ...existing])).slice(0, MAX_READ_INBOX_IDS);
  if (merged.length === existing.length && ids.every((id) => existing.includes(id))) {
    return career;
  }
  return {
    ...career,
    readInboxIds: merged,
  };
}

export function markAllInboxMessagesRead(career: CareerSave): CareerSave {
  const allIds = buildGmInboxMessages(career).map((m) => m.id);
  return markInboxMessagesRead(career, allIds);
}

/**
 * 직전 상태(prev)와 새 상태(next)를 비교해 방금 새로 도착한 미읽음 '긴급(urgent)' 또는 '중요(important)' 소식을 반환합니다.
 * - 경기 시뮬레이션, 오프시즌 진행, FA/트레이드 처리 직후 중요한 사건이 생겼을 때 실시간 알림 배너를 띄우는 용도
 */
export function findNewImportantInboxAlerts(
  prev: CareerSave,
  next: CareerSave
): GmInboxMessage[] {
  const prevIds = new Set(buildGmInboxMessages(prev).map((m) => m.id));
  const nextMsgs = buildGmInboxMessages(next);
  return nextMsgs.filter(
    (m) => !m.isRead && !prevIds.has(m.id) && (m.priority === 'urgent' || m.priority === 'important')
  );
}
