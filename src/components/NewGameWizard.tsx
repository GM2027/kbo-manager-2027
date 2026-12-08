import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Lock, Play, Shield, Sliders, Unlock } from 'lucide-react';
import { TEAM_STARTING_CASH_BILLION } from '../data/financesData';
import { FINAL_RANK_2026, FINAL_STANDINGS_2026_ORDER, KBO_TEAMS } from '../data/kboTeams';
import { TEAM_UI_THEMES } from '../data/realKboHistories';
import { DIFFICULTY_CONFIG, SELECTABLE_DIFFICULTIES } from '../engine/deepFranchise';
import { countPreGameEditorChanges, loadPreGameEditorStore } from '../storage/editorStorage';
import { GameDifficulty, TeamId, UiLayoutMode } from '../types/kbo';
import { useMobileUi } from '../hooks/useMobileUi';
import { TeamLogo } from './TeamLogo';

interface NewGameWizardProps {
  defaultEditorEnabled?: boolean;
  uiMode?: UiLayoutMode;
  onCancel: () => void;
  onOpenPreGameEditor?: () => void;
  onConfirmStart: (
    teamId: TeamId,
    gmName: string,
    difficulty: GameDifficulty,
    editorEnabled: boolean
  ) => void | Promise<void>;
  onPreviewTeamColor?: (teamId: TeamId) => void;
}

const DIFFICULTIES: GameDifficulty[] = SELECTABLE_DIFFICULTIES;

export const NewGameWizard: React.FC<NewGameWizardProps> = ({
  defaultEditorEnabled = false,
  uiMode = 'auto',
  onCancel,
  onOpenPreGameEditor,
  onConfirmStart,
  onPreviewTeamColor,
}) => {
  const { isMobileUi } = useMobileUi(uiMode);
  const [selectedTeam, setSelectedTeam] = useState<TeamId>('삼성');
  const [gmName, setGmName] = useState('');
  const [difficulty, setDifficulty] = useState<GameDifficulty>('어려움');
  const [editorEnabled, setEditorEnabled] = useState<boolean>(defaultEditorEnabled);
  const [starting, setStarting] = useState<boolean>(false);
  const preGameStore = loadPreGameEditorStore();
  const preGameChangeCount = countPreGameEditorChanges(preGameStore);

  useEffect(() => {
    onPreviewTeamColor?.(selectedTeam);
  }, [selectedTeam, onPreviewTeamColor]);

  const teamInfo = KBO_TEAMS[selectedTeam];
  const selectedCash =
    typeof preGameStore.clubCashOverrides[selectedTeam] === 'number'
      ? preGameStore.clubCashOverrides[selectedTeam]!
      : TEAM_STARTING_CASH_BILLION[selectedTeam];
  const selectedTheme = TEAM_UI_THEMES[selectedTeam];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <div className="h-1 w-full team-banner-grad transition-all duration-300" />
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>타이틀로 돌아가기</span>
          </button>
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-2 min-w-0">
            <span className="truncate">
              {isMobileUi ? '2027 구단 선택' : '새 게임 시작 · 2027시즌 구단 선택 (2027-01-01 개시)'}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold team-accent-text shrink-0">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: selectedTheme.primaryLight }}
              />
              {teamInfo.shortName} 컬러 테마 적용
            </span>
          </div>
        </div>
      </header>

      <main className={`flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-5 ${isMobileUi ? 'pb-36' : ''}`}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              2027 KBO 구단 선택
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              v18 재보정 선수 DB(731명 · 2024~2026 성적 반영)로 2027년 1월 1일부터 새 커리어를 시작합니다.
            </p>
          </div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            시즌 2027 · 144경기 · 731명 DB
          </div>
        </div>

        {/* Compact 2-column KBO 10-team Grid (2026시즌 최종 순위순: 삼성 → KT → KIA → LG → 두산 → SSG → 롯데 → NC → 한화 → 키움) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {FINAL_STANDINGS_2026_ORDER.map((tid) => {
            const info = KBO_TEAMS[tid];
            const rank2026 = FINAL_RANK_2026[tid];
            const isSelected = selectedTeam === tid;
            const startingCash =
              typeof preGameStore.clubCashOverrides[tid] === 'number'
                ? preGameStore.clubCashOverrides[tid]!
                : TEAM_STARTING_CASH_BILLION[tid];
            return (
              <button
                key={tid}
                type="button"
                onClick={() => setSelectedTeam(tid)}
                className={`flex items-center justify-between gap-3 p-3 rounded-md border text-left transition-colors ${
                  isSelected
                    ? 'team-accent-border team-accent-soft'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <TeamLogo teamId={tid} size="md" wide />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                      <span>{info.name}</span>
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: TEAM_UI_THEMES[tid].primaryLight }}
                      />
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {info.city} · {info.stadium}
                    </div>
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  <div className="text-right">
                    <div className="text-[11px] font-mono-stats font-bold text-emerald-700 dark:text-emerald-400">
                      자금 {startingCash}억
                    </div>
                    <div
                      className={`text-[11px] font-mono-stats ${
                        rank2026 === 1
                          ? 'font-bold text-amber-600 dark:text-amber-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      2026 최종 {rank2026}위{rank2026 === 1 ? ' · 우승' : ''}
                    </div>
                  </div>
                  {isSelected && (
                    <span className="w-5 h-5 rounded team-accent-bg flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Difficulty Selector (#6: 기본 추천 '어려움') */}
        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-md p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
              <Shield className="w-4 h-4 team-accent-text" />
              <span>프런트 운영 난이도 선택</span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              경기 결과는 절대 인위 조작되지 않으며, 타 구단 경쟁·에이전트 기준·예산 압박에 반영됩니다.
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {DIFFICULTIES.map((diffKey) => {
              const cfg = DIFFICULTY_CONFIG[diffKey];
              const active = difficulty === diffKey;
              return (
                <button
                  key={diffKey}
                  type="button"
                  onClick={() => setDifficulty(diffKey)}
                  className={`text-left p-3 rounded-md border transition-colors cursor-pointer ${
                    active
                      ? 'team-accent-border team-accent-soft'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">{cfg.label}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono-stats font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        외인 갱신 {cfg.maxForeignMarketRefreshesPerSeason}회
                      </span>
                      {active && <Check className="w-3.5 h-3.5 team-accent-text" />}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {cfg.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Editor Usage Selector */}
        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-md p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
              <Sliders className="w-4 h-4 team-accent-text" />
              <span>에디터 사용 여부 선택</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {preGameChangeCount > 0 ? (
                  <span className="text-orange-600 dark:text-orange-400 font-bold">
                    프리게임 수정 {preGameChangeCount}건 새 게임 자동 반영
                  </span>
                ) : (
                  '프리게임 수정 없음 (기본 DB)'
                )}
              </span>
              {onOpenPreGameEditor && (
                <button
                  type="button"
                  onClick={onOpenPreGameEditor}
                  className="px-2.5 py-1 rounded border border-orange-400/60 dark:border-orange-500/40 bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-900/50 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Sliders className="w-3 h-3" />
                  <span>프리게임 에디터</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setEditorEnabled(false)}
              className={`text-left p-3 rounded-md border transition-colors ${
                !editorEnabled
                  ? 'team-accent-border team-accent-soft'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                  <span>인게임 에디터 미사용 (정통 모드)</span>
                </span>
                {!editorEnabled && <Check className="w-3.5 h-3.5 team-accent-text" />}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                진행 중인 세이브의 선수 능력치·계약·재정 실시간 수정을 잠급니다. (프리게임 수정사항은 새 게임 시작 시 정상 반영)
              </p>
            </button>

            <button
              type="button"
              onClick={() => setEditorEnabled(true)}
              className={`text-left p-3 rounded-md border transition-colors ${
                editorEnabled
                  ? 'team-accent-border team-accent-soft'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                  <Unlock className="w-3.5 h-3.5 text-orange-500" />
                  <span>인게임 에디터 사용 허용</span>
                </span>
                {editorEnabled && <Check className="w-3.5 h-3.5 team-accent-text" />}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                시즌 진행 중 [리그 · 관리 → 에디터 · 설정]에서 선수·신규 생성·병역·계약·재정을 수정하고 이력 복구를 사용할 수 있습니다.
              </p>
            </button>
          </div>
        </div>

        {/* Selected Team + GM Name + Start CTA */}
        {!isMobileUi && (
        <div className="border team-accent-border bg-white dark:bg-slate-900 rounded-md p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <TeamLogo teamId={selectedTeam} size="md" />
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                선택 구단 · 난이도 {DIFFICULTY_CONFIG[difficulty].label} ·{' '}
                {editorEnabled ? '인게임 에디터 ON' : '정통 모드 (에디터 OFF)'}
              </div>
              <div className="text-base font-bold">
                {teamInfo.name} ·{' '}
                <span className="font-mono-stats text-emerald-700 dark:text-emerald-400">
                  {selectedCash}억 원
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="text"
              value={gmName}
              onChange={(e) => setGmName(e.target.value)}
              placeholder="단장 이름 (선택 입력)"
              maxLength={16}
              className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-slate-500"
            />
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              취소
            </button>
            <button
              type="button"
              disabled={starting}
              onClick={async () => {
                if (starting) return;
                setStarting(true);
                try {
                  await onConfirmStart(selectedTeam, gmName, difficulty, editorEnabled);
                } finally {
                  setStarting(false);
                }
              }}
              className="px-5 py-2 text-sm font-bold rounded team-accent-bg flex items-center justify-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Play className="w-4 h-4" />
              <span>{starting ? '구단 준비 중...' : '커리어 시작'}</span>
            </button>
          </div>
        </div>
        )}
      </main>

      {isMobileUi && (
        <div className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-200/95 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-3.5 py-3 shadow-[0_-6px_24px_rgba(15,23,42,0.12)] mobile-safe-bottom space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <TeamLogo teamId={selectedTeam} size="xs" />
              <div className="min-w-0">
                <div className="text-xs font-black text-slate-900 dark:text-white truncate">
                  {teamInfo.name} ·{' '}
                  <span className="font-mono-stats text-emerald-600 dark:text-emerald-400">
                    {selectedCash}억
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  난이도 {DIFFICULTY_CONFIG[difficulty].label} · {editorEnabled ? '에디터 ON' : '정통 모드'}
                </div>
              </div>
            </div>
            <input
              type="text"
              value={gmName}
              onChange={(e) => setGmName(e.target.value)}
              placeholder="단장 이름"
              maxLength={16}
              className="w-32 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled={starting}
            onClick={async () => {
              if (starting) return;
              setStarting(true);
              try {
                await onConfirmStart(selectedTeam, gmName, difficulty, editorEnabled);
              } finally {
                setStarting(false);
              }
            }}
            className="w-full min-h-[44px] px-4 py-2.5 text-sm font-extrabold rounded-xl team-accent-btn flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{starting ? '구단 준비 중...' : `${teamInfo.shortName} 단장 취임 시작`}</span>
          </button>
        </div>
      )}
    </div>
  );
};
