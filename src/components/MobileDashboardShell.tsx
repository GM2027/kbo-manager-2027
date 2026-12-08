import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  Download,
  Home,
  LayoutGrid,
  LogOut,
  Monitor,
  Moon,
  Play,
  Save,
  Scale,
  Search,
  Sliders,
  Sun,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AudioSettings } from '../audio/audioManager';
import { COACH_ROLES } from '../data/coachesData';
import { AppSettings, CareerSave } from '../types/kbo';
import { AnimatedNumber } from './AnimatedNumber';
import { TeamLogo } from './TeamLogo';

export interface MobileNavSubItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface MobileNavGroupItem {
  id: string;
  label: string;
  section: '구단 · 경기' | '프런트 · 전력' | '리그 · 관리';
  icon: React.ComponentType<{ className?: string }>;
  defaultTab: string;
  tabs: MobileNavSubItem[];
}

export interface MobileStandingSummary {
  wins: number;
  losses: number;
  draws: number;
  games: number;
  rank: number;
  isTied?: boolean;
}

export interface MobileOffseasonReadiness {
  requiredCompletedCount: number;
  requiredTotalCount: number;
  canApproveNextSeason: boolean;
}

export interface MobileHeaderProps {
  career: CareerSave;
  teamName: string;
  teamShortName: string;
  currentCalendarDate: {
    displayDate: string;
    koreanFullDate: string;
    phaseLabel: string;
  };
  myStanding?: MobileStandingSummary;
  nextSeriesLength: number;
  isAwardsCeremonyPending: boolean;
  isRolledOverOffseason: boolean;
  offseasonReadiness: MobileOffseasonReadiness;
  targetOpeningSeason: number;
  quickSaveDone: boolean;
  totalMenuAlertCount: number;
  onSimulateNextGame: () => void;
  onSimulateNextSeries: () => void;
  onSimulatePostseason: () => void;
  onEnterNextSeasonOffseason: () => void;
  onOpenStep8Approval: () => void;
  onSelectTab: (tabId: string) => void;
  onQuickSave: () => void;
  onOpenSearch: () => void;
  onOpenMenu: () => void;
}

export const MobileDashboardHeader: React.FC<MobileHeaderProps> = ({
  career,
  teamName,
  teamShortName,
  currentCalendarDate,
  myStanding,
  nextSeriesLength,
  isAwardsCeremonyPending,
  isRolledOverOffseason,
  offseasonReadiness,
  targetOpeningSeason,
  quickSaveDone,
  totalMenuAlertCount,
  onSimulateNextGame,
  onSimulateNextSeries,
  onSimulatePostseason,
  onEnterNextSeasonOffseason,
  onOpenStep8Approval,
  onSelectTab,
  onQuickSave,
  onOpenSearch,
  onOpenMenu,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 dark:border-slate-800/90 bg-white/96 dark:bg-slate-900/96 backdrop-blur-md kbo-club-ambient-header shadow-[0_2px_10px_rgba(15,23,42,0.06)] dark:shadow-[0_2px_14px_rgba(0,0,0,0.45)] mobile-safe-top">
      {/* Row 1: Club Identity + Quick Utility Icons */}
      <div className="px-3 py-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2 min-w-0 text-left active:opacity-80"
        >
          <TeamLogo teamId={career.playerTeamId} size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[13px] font-black tracking-tight text-slate-900 dark:text-white truncate">
                {teamName || teamShortName}
              </span>
              <span className="text-[10px] font-mono-stats font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                {career.season}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-stats truncate flex items-center gap-1 mt-0.5">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                <AnimatedNumber value={myStanding?.wins ?? 0} />승{' '}
                <AnimatedNumber value={myStanding?.losses ?? 0} />패
                {myStanding && myStanding.draws > 0 ? ` ${myStanding.draws}무` : ''}
              </span>
              <span className="opacity-40">·</span>
              <span className="font-bold team-accent-text">
                {myStanding?.games
                  ? `${myStanding.isTied ? '공동 ' : ''}${myStanding.rank}위`
                  : '개막 대기'}
              </span>
              <span className="opacity-40">·</span>
              <span>
                {career.gamesPlayed}/{career.totalRegularGames}G
              </span>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onQuickSave}
            aria-label="빠른 저장"
            title="즉시 빠른 저장"
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors ${
              quickSaveDone
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/70 text-emerald-600 dark:text-emerald-400 active:scale-95'
            }`}
          >
            <Save className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="선수 통합 검색"
            title="선수 통합 검색"
            className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/70 text-orange-600 dark:text-orange-400 flex items-center justify-center active:scale-95"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="전체 메뉴 열기"
            title="전체 메뉴 및 도구"
            className="relative w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 flex items-center justify-center active:scale-95"
          >
            <LayoutGrid className="w-4 h-4" />
            {totalMenuAlertCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full team-accent-bg text-[9px] font-mono-stats font-black flex items-center justify-center shadow-xs">
                {totalMenuAlertCount > 9 ? '9+' : totalMenuAlertCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Row 2: Live Date Pill + One-Thumb Primary Phase Progression CTA */}
      <div className="px-3 pb-2.5 pt-0.5 flex items-center justify-between gap-2">
        <div
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100/90 dark:bg-slate-800/85 border border-slate-200/80 dark:border-slate-700/70 min-w-0"
          title={`${currentCalendarDate.koreanFullDate} · ${currentCalendarDate.phaseLabel}`}
        >
          <CalendarDays className="w-3.5 h-3.5 team-accent-text shrink-0" />
          <div className="min-w-0 leading-tight">
            <div className="text-[11px] font-extrabold font-mono-stats text-slate-900 dark:text-white truncate">
              {currentCalendarDate.displayDate}
            </div>
            <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
              {currentCalendarDate.phaseLabel}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {career.phase === 'REGULAR_SEASON' && career.gamesPlayed < career.totalRegularGames && (
            <>
              <button
                type="button"
                onClick={onSimulateNextGame}
                className="min-h-[38px] px-3 py-1.5 text-xs font-extrabold rounded-lg border team-accent-border team-accent-text team-accent-soft flex items-center gap-1 active:scale-95 transition-transform"
              >
                <Play className="w-3 h-3" />
                <span>1경기</span>
              </button>
              <button
                type="button"
                onClick={onSimulateNextSeries}
                className="min-h-[38px] px-3.5 py-1.5 text-xs font-extrabold rounded-lg team-accent-btn flex items-center gap-1.5 active:scale-95 transition-transform"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{nextSeriesLength}연전 진행</span>
              </button>
            </>
          )}

          {career.phase === 'REGULAR_SEASON' && career.gamesPlayed >= career.totalRegularGames && (
            <button
              type="button"
              onClick={onSimulateNextGame}
              className="min-h-[38px] px-3.5 py-1.5 text-xs font-extrabold rounded-lg team-accent-btn flex items-center gap-1.5 active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>포스트시즌 진입</span>
            </button>
          )}

          {career.phase === 'POSTSEASON' && career.postseason.currentSeries && (
            <button
              type="button"
              onClick={onSimulatePostseason}
              className="min-h-[38px] px-3.5 py-1.5 text-xs font-extrabold rounded-lg team-accent-btn flex items-center gap-1.5 active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>PS 1경기 진행</span>
            </button>
          )}

          {career.phase === 'OFFSEASON' && (
            <>
              {isAwardsCeremonyPending ? (
                <button
                  type="button"
                  onClick={() => onSelectTab('awards')}
                  className="min-h-[38px] px-3 py-1.5 text-xs font-black rounded-lg bg-amber-500 text-slate-950 flex items-center gap-1.5 shadow-sm active:scale-95"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>KBO 시상식</span>
                </button>
              ) : !isRolledOverOffseason ? (
                <button
                  type="button"
                  onClick={onEnterNextSeasonOffseason}
                  className="min-h-[38px] px-3 py-1.5 text-xs font-black rounded-lg bg-indigo-600 text-white flex items-center gap-1.5 shadow-sm active:scale-95"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>{career.season + 1}시즌 전환</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onSelectTab('offseason')}
                    className="min-h-[38px] px-2.5 py-1.5 text-[11px] font-extrabold rounded-lg border team-accent-border team-accent-text team-accent-soft flex items-center gap-1 active:scale-95"
                  >
                    <CalendarDays className="w-3.5 h-3.5" />
                    <span>
                      단장실 {offseasonReadiness.requiredCompletedCount}/{offseasonReadiness.requiredTotalCount}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenStep8Approval}
                    className={`min-h-[38px] px-3 py-1.5 text-[11px] font-extrabold rounded-lg flex items-center gap-1 active:scale-95 ${
                      offseasonReadiness.canApproveNextSeason
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                    <span>{targetOpeningSeason} 개막</span>
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export interface MobileSubTabBarProps {
  activeGroup: MobileNavGroupItem;
  activeTab: string;
  careerPhase: CareerSave['phase'];
  isAwardsCeremonyPending: boolean;
  offseasonReadiness: MobileOffseasonReadiness;
  pendingIncomingTradeCount: number;
  pendingNewsBadge: number;
  onSelectTab: (tabId: string) => void;
}

export const MobileSubTabBar: React.FC<MobileSubTabBarProps> = ({
  activeGroup,
  activeTab,
  careerPhase,
  isAwardsCeremonyPending,
  offseasonReadiness,
  pendingIncomingTradeCount,
  pendingNewsBadge,
  onSelectTab,
}) => {
  if (activeGroup.tabs.length <= 1) return null;

  return (
    <div className="gm-subtab-bar px-2 py-1.5 overflow-x-auto no-scrollbar">
      <div className="flex items-center gap-1.5 min-w-max">
        {activeGroup.tabs.map((sub) => {
          const SubIcon = sub.icon;
          const isSubActive = activeTab === sub.id;
          const subBadge =
            sub.id === 'awards' && isAwardsCeremonyPending
              ? { text: '진행', cls: isSubActive ? 'bg-white/25 text-white' : 'bg-amber-500 text-slate-950' }
              : sub.id === 'offseason' && careerPhase === 'OFFSEASON'
                ? {
                    text: `${offseasonReadiness.requiredCompletedCount}/${offseasonReadiness.requiredTotalCount}`,
                    cls: isSubActive
                      ? 'bg-white/25 text-white'
                      : offseasonReadiness.canApproveNextSeason
                        ? 'bg-emerald-600 text-white'
                        : 'team-accent-badge',
                  }
                : sub.id === 'contracts' && pendingIncomingTradeCount > 0
                  ? {
                      text: String(pendingIncomingTradeCount),
                      cls: isSubActive ? 'bg-white/25 text-white' : 'bg-indigo-600 text-white',
                    }
                  : sub.id === 'news' && pendingNewsBadge > 0
                    ? {
                        text: String(pendingNewsBadge),
                        cls: isSubActive ? 'bg-white/25 text-white' : 'team-accent-bg',
                      }
                    : null;

          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => onSelectTab(sub.id)}
              className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-all active:scale-95 ${
                isSubActive
                  ? 'team-accent-bg shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 bg-slate-100/70 dark:bg-slate-800/70'
              }`}
            >
              <SubIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{sub.label}</span>
              {subBadge && (
                <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono-stats font-bold ${subBadge.cls}`}>
                  {subBadge.text}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export interface MobileBottomNavProps {
  activeGroupId: string;
  menuOpen: boolean;
  careerPhase: CareerSave['phase'];
  offseasonReadiness: MobileOffseasonReadiness;
  pendingIncomingTradeCount: number;
  secondaryAlertCount: number;
  onSelectGroupById: (groupId: string) => void;
  onToggleMenu: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeGroupId,
  menuOpen,
  careerPhase,
  offseasonReadiness,
  pendingIncomingTradeCount,
  secondaryAlertCount,
  onSelectGroupById,
  onToggleMenu,
}) => {
  const primaryGroupIds = new Set(['home', 'season', 'squad', 'frontOffice']);
  const isSecondaryGroupActive = !primaryGroupIds.has(activeGroupId);

  const frontOfficeBadge =
    careerPhase === 'OFFSEASON'
      ? `${offseasonReadiness.requiredCompletedCount}/${offseasonReadiness.requiredTotalCount}`
      : pendingIncomingTradeCount > 0
        ? String(pendingIncomingTradeCount)
        : null;

  const items = [
    {
      id: 'home',
      label: '홈',
      icon: Home,
      active: !menuOpen && activeGroupId === 'home',
      badge: null as string | null,
      onClick: () => onSelectGroupById('home'),
    },
    {
      id: 'season',
      label: '경기·순위',
      icon: CalendarDays,
      active: !menuOpen && activeGroupId === 'season',
      badge: careerPhase === 'POSTSEASON' ? 'PS' : null,
      onClick: () => onSelectGroupById('season'),
    },
    {
      id: 'squad',
      label: '선수단',
      icon: Users,
      active: !menuOpen && activeGroupId === 'squad',
      badge: null,
      onClick: () => onSelectGroupById('squad'),
    },
    {
      id: 'frontOffice',
      label: careerPhase === 'OFFSEASON' ? '오프시즌' : '프런트',
      icon: Briefcase,
      active: !menuOpen && activeGroupId === 'frontOffice',
      badge: frontOfficeBadge,
      onClick: () => onSelectGroupById('frontOffice'),
    },
    {
      id: 'more',
      label: '전체 메뉴',
      icon: LayoutGrid,
      active: menuOpen || isSecondaryGroupActive,
      badge: secondaryAlertCount > 0 ? (secondaryAlertCount > 9 ? '9+' : String(secondaryAlertCount)) : null,
      onClick: onToggleMenu,
    },
  ];

  return (
    <nav
      aria-label="모바일 하단 내비게이션"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/95 dark:border-slate-800/95 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(15,23,42,0.08)] dark:shadow-[0_-6px_24px_rgba(0,0,0,0.45)] mobile-safe-bottom"
    >
      <div className="grid grid-cols-5 h-15 px-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-lg mx-0.5 my-1 transition-colors active:scale-95 ${
                item.active
                  ? 'team-accent-soft font-black'
                  : 'text-slate-500 dark:text-slate-400 font-semibold'
              }`}
            >
              <span className="relative">
                <Icon className={`w-[19px] h-[19px] ${item.active ? 'team-accent-text' : ''}`} />
                {item.badge && (
                  <span className="absolute -top-1.5 -right-2.5 px-1 min-w-[16px] h-4 rounded-full team-accent-bg text-[9px] font-mono-stats font-black flex items-center justify-center shadow-xs">
                    {item.badge}
                  </span>
                )}
              </span>
              <span className={`text-[10px] leading-tight truncate max-w-full ${item.active ? 'team-accent-text' : ''}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export interface MobileFullMenuSheetProps {
  open: boolean;
  career: CareerSave;
  teamName: string;
  settings: AppSettings;
  audioSettings: AudioSettings;
  navGroups: MobileNavGroupItem[];
  navSections: MobileNavGroupItem['section'][];
  activeGroupId: string;
  isRookieDraftOpenLive: boolean;
  isAwardsCeremonyPending: boolean;
  offseasonReadiness: MobileOffseasonReadiness;
  pendingIncomingTradeCount: number;
  pendingNewsBadge: number;
  quickSaveDone: boolean;
  onClose: () => void;
  onSelectNavGroup: (grp: MobileNavGroupItem) => void;
  onOpenCoachContracts: () => void;
  onOpenSearch: () => void;
  onOpenCompare: () => void;
  onQuickSave: () => void;
  onExportSave?: () => void;
  onToggleMute: () => void;
  onOpenSoundModal: () => void;
  onToggleTheme: () => void;
  onSwitchToDesktopUi: () => void;
  onExitToTitle: () => void;
}

export const MobileFullMenuSheet: React.FC<MobileFullMenuSheetProps> = ({
  open,
  career,
  teamName,
  settings,
  audioSettings,
  navGroups,
  navSections,
  activeGroupId,
  isRookieDraftOpenLive,
  isAwardsCeremonyPending,
  offseasonReadiness,
  pendingIncomingTradeCount,
  pendingNewsBadge,
  quickSaveDone,
  onClose,
  onSelectNavGroup,
  onOpenCoachContracts,
  onOpenSearch,
  onOpenCompare,
  onQuickSave,
  onExportSave,
  onToggleMute,
  onOpenSoundModal,
  onToggleTheme,
  onSwitchToDesktopUi,
  onExitToTitle,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex flex-col justify-end"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[86dvh] rounded-t-2xl border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-2xl flex flex-col overflow-hidden mobile-safe-bottom"
          >
            {/* Sheet Drag Handle + Header */}
            <div className="pt-2 pb-2.5 px-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
              <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mb-2.5" />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <TeamLogo teamId={career.playerTeamId} size="sm" />
                  <div className="min-w-0">
                    <div className="text-sm font-black truncate">{teamName}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {career.season}시즌 · {career.gmName || '단장'} 프런트 메뉴
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="전체 메뉴 닫기"
                  className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 active:scale-95"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-4">
              {/* Quick Tools Strip */}
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSearch();
                  }}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-[11px] font-bold active:scale-95"
                >
                  <Search className="w-4 h-4 text-orange-500" />
                  <span>선수 검색</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCompare();
                  }}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-[11px] font-bold active:scale-95"
                >
                  <Scale className="w-4 h-4 text-sky-500" />
                  <span>1:1 비교</span>
                </button>
                <button
                  type="button"
                  onClick={onQuickSave}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl border text-[11px] font-bold active:scale-95 ${
                    quickSaveDone
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900'
                  }`}
                >
                  <Save className="w-4 h-4 text-emerald-500" />
                  <span>{quickSaveDone ? '저장됨 ✓' : '빠른 저장'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-[11px] font-bold active:scale-95"
                >
                  {settings.theme === 'dark' ? (
                    <Sun className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Moon className="w-4 h-4 text-slate-700" />
                  )}
                  <span>{settings.theme === 'dark' ? '라이트' : '다크'}</span>
                </button>
              </div>

              {/* All 17 Navigation Groups by Section */}
              {navSections.map((sec) => {
                const groupsInSec = navGroups.filter((g) => g.section === sec);
                return (
                  <div key={sec} className="space-y-2">
                    <div className="text-[11px] font-extrabold tracking-wider text-slate-400 dark:text-slate-500 uppercase px-0.5">
                      {sec}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {groupsInSec.map((grp) => {
                        const Icon = grp.icon;
                        const active = activeGroupId === grp.id;
                        const badge =
                          grp.id === 'season' && career.phase === 'POSTSEASON'
                            ? { text: 'PS', cls: active ? 'bg-white/25 text-white' : 'bg-amber-500 text-slate-950' }
                            : grp.id === 'prospects' && isRookieDraftOpenLive
                              ? { text: '개막', cls: active ? 'bg-white/25 text-white' : 'bg-emerald-500 text-white' }
                              : grp.id === 'records' && isAwardsCeremonyPending
                                ? { text: '진행', cls: active ? 'bg-white/25 text-white' : 'bg-amber-500 text-slate-950' }
                                : grp.id === 'frontOffice' && career.phase === 'OFFSEASON'
                                  ? {
                                      text: `${offseasonReadiness.requiredCompletedCount}/${offseasonReadiness.requiredTotalCount}`,
                                      cls: active ? 'bg-white/25 text-white' : 'team-accent-badge',
                                    }
                                  : grp.id === 'frontOffice' && pendingIncomingTradeCount > 0
                                    ? {
                                        text: String(pendingIncomingTradeCount),
                                        cls: active ? 'bg-white/25 text-white' : 'bg-indigo-600 text-white',
                                      }
                                    : grp.id === 'leagueOps' && pendingNewsBadge > 0
                                      ? {
                                          text: String(pendingNewsBadge),
                                          cls: active ? 'bg-white/25 text-white' : 'team-accent-bg',
                                        }
                                      : null;

                        return (
                          <button
                            key={grp.id}
                            type="button"
                            onClick={() => {
                              onSelectNavGroup(grp);
                              onClose();
                            }}
                            className={`min-h-[46px] px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors active:scale-[0.98] ${
                              active
                                ? 'team-accent-bg border-transparent shadow-sm'
                                : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/90 text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <Icon className="w-4 h-4 shrink-0" />
                              <span className="text-xs font-bold truncate">{grp.label}</span>
                            </span>
                            {badge && (
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-mono-stats font-extrabold shrink-0 ${badge.cls}`}
                              >
                                {badge.text}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Compact Coaching Staff Card */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                    코칭스태프 현황
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenCoachContracts();
                    }}
                    className="text-[11px] font-bold team-accent-text"
                  >
                    영입·해지 →
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                  {COACH_ROLES.map((role) => {
                    const found = (career.coaches[career.playerTeamId] ?? []).find((c) => c.role === role);
                    return (
                      <div key={role} className="flex items-center justify-between gap-1.5 min-w-0">
                        <span className="flex items-center gap-1.5 truncate text-slate-500 dark:text-slate-400">
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              found ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                          />
                          <span className="truncate">{role}</span>
                        </span>
                        <span
                          className={
                            found
                              ? 'font-semibold text-slate-800 dark:text-slate-200 shrink-0'
                              : 'font-bold text-amber-600 dark:text-amber-400 shrink-0'
                          }
                        >
                          {found ? found.name : '공석'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* System Controls Row */}
              <div className="grid grid-cols-2 gap-2 pb-2">
                {onExportSave && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onExportSave();
                    }}
                    className="col-span-2 min-h-[42px] px-3 py-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <Download className="w-4 h-4" />
                    <span>세이브 파일 내보내기 (.json)</span>
                  </button>
                )}
                <button
                  type="button"
                  data-no-click-sound="true"
                  onClick={onToggleMute}
                  className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95"
                >
                  {audioSettings.masterEnabled ? (
                    <Volume2 className="w-4 h-4 text-orange-500" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-400" />
                  )}
                  <span>{audioSettings.masterEnabled ? '사운드 ON' : '음소거됨'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSoundModal();
                  }}
                  className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <Sliders className="w-4 h-4 text-slate-500" />
                  <span>사운드 상세</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSwitchToDesktopUi();
                  }}
                  className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <Monitor className="w-4 h-4 text-indigo-500" />
                  <span>PC(온라인) UI</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onExitToTitle();
                  }}
                  className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  <span>시작 화면</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
