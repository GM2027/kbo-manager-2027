import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Edit3,
  FolderOpen,
  Moon,
  Play,
  Plus,
  Settings,
  ShieldCheck,
  Sliders,
  Smartphone,
  Sun,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { audioManager, AudioSettings } from '../audio/audioManager';
import { KBO_TEAMS, TEAM_IDS } from '../data/kboTeams';
import { CareerSummaryItem, formatStorageBytes } from '../storage/careerStorage';
import { countPreGameEditorChanges, loadPreGameEditorStore } from '../storage/editorStorage';
import { AppSettings, GamePhase, UiLayoutMode } from '../types/kbo';
import { useMobileUi } from '../hooks/useMobileUi';
import { TeamLogo } from './TeamLogo';
import { KboOfficialLogo } from './KboOfficialLogo';
import { KoreanSeriesTrophyLogo } from './KoreanSeriesTrophyLogo';
import { SoundSettingsPanel } from './SoundSettingsPanel';
import stadiumHeroImg from '../assets/images/title_kbo_stadium_hero_1795524143792.jpg';

interface TitleScreenProps {
  savedCareers: CareerSummaryItem[];
  lastPlayedCareer: CareerSummaryItem | null;
  settings: AppSettings;
  onStartNewGame: () => void;
  onStartExpansionClub?: () => void;
  onOpenPreGameEditor?: () => void;
  onContinueCareer: (careerId: string) => void;
  onDeleteCareer: (careerId: string) => void;
  onRenameCareer: (careerId: string, newLabel: string) => void;
  onImportJson: (jsonText: string) => void;
  onUpdateSettings: (next: AppSettings) => void;
}

function formatPhaseLabel(phase: GamePhase): string {
  switch (phase) {
    case 'INTRO':
      return '취임 준비';
    case 'STAFF':
      return '코칭스태프 구성';
    case 'ROSTER_ANALYSIS':
      return '전력 분석';
    case 'REINFORCEMENT':
      return '전력 보강';
    case 'SPECIAL_DRAFT':
      return '특별 드래프트';
    case 'OPENING_ROSTER':
      return '개막 엔트리 확정';
    case 'EXPANSION_SETUP':
      return '창단 개막 준비 중';
    case 'REGULAR_SEASON':
      return '정규시즌 진행 중';
    case 'POSTSEASON':
      return '포스트시즌';
    case 'OFFSEASON':
      return '오프시즌 스토브리그';
  }
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  savedCareers,
  lastPlayedCareer,
  settings,
  onStartNewGame,
  onStartExpansionClub,
  onOpenPreGameEditor,
  onContinueCareer,
  onDeleteCareer,
  onRenameCareer,
  onImportJson,
  onUpdateSettings,
}) => {
  const [activeModal, setActiveModal] = useState<'slots' | 'import' | 'settings' | null>(null);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [editingCareerId, setEditingCareerId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [heroImgError, setHeroImgError] = useState(false);
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() => audioManager.getSettings());
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return audioManager.subscribe((next) => setAudioSettings(next));
  }, []);

  const isDark = settings.theme === 'dark';
  const { isMobileUi } = useMobileUi(settings.uiMode);
  const currentUiMode: UiLayoutMode = settings.uiMode ?? 'auto';
  const latestTeam = lastPlayedCareer ? KBO_TEAMS[lastPlayedCareer.playerTeamId] : null;
  const preGameChangeCount = countPreGameEditorChanges(loadPreGameEditorStore());

  const handleImportSubmit = () => {
    setImportError(null);
    if (!importText.trim()) {
      setImportError('세이브 JSON 내용을 입력하거나 파일을 선택해주세요.');
      return;
    }
    try {
      onImportJson(importText);
      setImportText('');
      setActiveModal(null);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : '세이브 불러오기에 실패했습니다.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      setImportText(content);
      setImportError(null);
    };
    reader.readAsText(file, 'utf-8');
  };

  const commitRename = (careerId: string) => {
    if (editingName.trim()) {
      onRenameCareer(careerId, editingName.trim());
    }
    setEditingCareerId(null);
  };

  const latestWinPct =
    lastPlayedCareer && lastPlayedCareer.wins + lastPlayedCareer.losses > 0
      ? (lastPlayedCareer.wins / (lastPlayedCareer.wins + lastPlayedCareer.losses)).toFixed(3)
      : '0.000';

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col justify-between bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* 풀-블리드 야간 KBO 야구장 배경 + 정제된 대비 스크림 */}
      <div className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden">
        {!heroImgError ? (
          <img
            src={stadiumHeroImg}
            alt="KBO 야간 프로야구 구장 전경"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgError(true)}
            className="w-full h-full object-cover object-center scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#061024] via-[#0F1E3A] to-[#0B2E1E]" />
        )}

        {isDark ? (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/94 via-slate-950/76 to-slate-950/38" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/96 via-slate-950/20 to-slate-950/65" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/82 to-slate-900/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-white/94 via-white/15 to-white/70" />
          </>
        )}
      </div>

      {/* 상단 미니멀 글래스 헤더 */}
      <header className="relative z-10 w-full border-b border-slate-900/8 dark:border-white/8 backdrop-blur-md bg-white/65 dark:bg-slate-950/45 mobile-safe-top">
        <div
          className={
            isMobileUi
              ? 'px-4 h-14 flex items-center justify-between gap-2'
              : 'max-w-6xl mx-auto px-6 sm:px-8 h-16 flex items-center justify-between gap-4'
          }
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <KboOfficialLogo variant="emblem" className={isMobileUi ? 'w-7 h-7' : 'w-8 h-8'} />
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span
                className={`font-black tracking-tight text-slate-950 dark:text-white truncate ${
                  isMobileUi ? 'text-sm' : 'text-base'
                }`}
              >
                KBO GM
              </span>
              <span className="font-mono-stats text-xs font-extrabold text-orange-600 dark:text-amber-400">
                2027
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenPreGameEditor && (
              <button
                type="button"
                onClick={onOpenPreGameEditor}
                className={`relative inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold border border-slate-300/75 dark:border-white/12 bg-white/75 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/12 transition-colors whitespace-nowrap cursor-pointer ${
                  isMobileUi ? 'p-2' : 'px-3 py-1.5'
                }`}
                title="새 게임에 반영되는 프리게임 선수·구단 에디터"
              >
                <Sliders className="w-3.5 h-3.5 text-orange-500" />
                {!isMobileUi && <span className="hidden sm:inline">에디터</span>}
                {preGameChangeCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-orange-600 text-white text-[10px] font-mono-stats font-bold">
                    {preGameChangeCount}
                  </span>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveModal('import')}
              title="JSON 세이브 가져오기"
              className={`inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold border border-slate-300/75 dark:border-white/12 bg-white/75 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/12 transition-colors whitespace-nowrap cursor-pointer ${
                isMobileUi ? 'p-2' : 'px-3 py-1.5'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              {!isMobileUi && <span className="hidden sm:inline">가져오기</span>}
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('settings')}
              title="환경 설정"
              className={`inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold border border-slate-300/75 dark:border-white/12 bg-white/75 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/12 transition-colors whitespace-nowrap cursor-pointer ${
                isMobileUi ? 'p-2' : 'px-3 py-1.5'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              {!isMobileUi && <span className="hidden sm:inline">설정</span>}
            </button>
            <div className="w-px h-4 bg-slate-300/70 dark:bg-white/12 mx-0.5 hidden sm:block" />
            <button
              type="button"
              data-no-click-sound="true"
              onClick={() => {
                const next = audioManager.toggleMasterMute();
                if (next.masterEnabled) {
                  audioManager.unlockAudio();
                  audioManager.play('button_click', { force: true });
                }
              }}
              aria-label={audioSettings.masterEnabled ? '사운드 음소거' : '사운드 켜기'}
              title={audioSettings.masterEnabled ? '사운드 ON (클릭 시 음소거)' : '사운드 음소거 (클릭 시 켜기)'}
              className="p-2 rounded-lg border border-slate-300/75 dark:border-white/12 bg-white/75 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/12 transition-colors cursor-pointer"
            >
              {audioSettings.masterEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-orange-500" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  ...settings,
                  theme: isDark ? 'light' : 'dark',
                })
              }
              aria-label="테마 전환"
              title={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
              className="p-2 rounded-lg border border-slate-300/75 dark:border-white/12 bg-white/75 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/12 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-slate-700" />}
            </button>
          </div>
        </div>
      </header>

      {/* 메인 히어로 섹션 (정돈된 모바일 전용 UI / 깔끔한 2단 데스크톱 UI) */}
      {isMobileUi ? (
        <main className="relative z-10 flex-1 flex flex-col justify-between px-4 py-6 space-y-5">
          {/* 모바일 타이틀 헤더 */}
          <div className="space-y-1.5 pt-1">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.22em] text-orange-600 dark:text-amber-400">
              <Smartphone className="w-3 h-3" />
              <span>2027 KBO FRONT OFFICE</span>
            </div>
            <h1 className="text-[1.85rem] font-black tracking-tight leading-[1.12] text-slate-950 dark:text-white">
              KBO 단장 시뮬레이터
            </h1>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300/90">
              실제 10구단 운영부터 제11구단 창단까지 한 손으로 즐기는 프런트 오피스
            </p>
          </div>

          {/* 최근 진행 중인 커리어 빠른 복귀 카드 */}
          {lastPlayedCareer && latestTeam ? (
            <div className="rounded-2xl border border-slate-200/85 dark:border-white/12 bg-white/90 dark:bg-slate-950/78 backdrop-blur-xl shadow-xl overflow-hidden">
              <div
                className="h-[3px] w-full"
                style={{ backgroundColor: latestTeam.primaryColor }}
              />
              <div className="p-4 space-y-3.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-extrabold tracking-wide text-orange-600 dark:text-amber-400">
                    이어하기
                  </span>
                  <span className="font-mono-stats font-semibold text-slate-500 dark:text-slate-400">
                    {lastPlayedCareer.season} 시즌 · {formatPhaseLabel(lastPlayedCareer.phase)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-100/90 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 flex items-center justify-center shrink-0">
                    <TeamLogo teamId={lastPlayedCareer.playerTeamId} size="sm" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-base font-black text-slate-950 dark:text-white truncate">
                      {lastPlayedCareer.label}
                    </div>
                    <div className="text-xs font-mono-stats text-slate-500 dark:text-slate-400 mt-0.5">
                      {lastPlayedCareer.rank ? `${lastPlayedCareer.rank}위 · ` : ''}
                      {lastPlayedCareer.wins}승 {lastPlayedCareer.losses}패
                      {lastPlayedCareer.draws > 0 ? ` ${lastPlayedCareer.draws}무` : ''} ·{' '}
                      {lastPlayedCareer.gamesPlayed}/{lastPlayedCareer.totalRegularGames}G
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onContinueCareer(lastPlayedCareer.careerId)}
                  className="w-full min-h-[46px] py-2.5 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 active:scale-[0.99] font-extrabold text-sm flex items-center justify-center gap-2 transition-transform cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>프런트 오피스 입장</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200/85 dark:border-white/12 bg-white/88 dark:bg-slate-950/72 backdrop-blur-xl shadow-xl p-4 flex items-center gap-3.5">
              <KoreanSeriesTrophyLogo size="sm" season={2027} showCaption={false} />
              <div className="min-w-0">
                <div className="text-sm font-black text-slate-950 dark:text-white">
                  2027 한국시리즈 우승 도전
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 mt-0.5">
                  731명 실존 선수 DB · 144경기 · FA · 드래프트 · 스카우팅
                </p>
              </div>
            </div>
          )}

          {/* 모바일 모드 선택 액션 스택 */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onStartNewGame}
              className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 active:brightness-95 text-white shadow-lg shadow-orange-950/25 flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-3 text-left">
                <span className="w-8 h-8 rounded-lg bg-white/18 flex items-center justify-center shrink-0">
                  <Plus className="w-4 h-4" />
                </span>
                <span>
                  <span className="block text-sm font-black leading-tight">일반 단장 모드</span>
                  <span className="block text-[11px] text-white/80 font-medium mt-0.5">
                    기존 KBO 10개 구단 선택
                  </span>
                </span>
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            {onStartExpansionClub && (
              <button
                type="button"
                onClick={onStartExpansionClub}
                className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-white/88 dark:bg-slate-900/85 active:bg-slate-100 dark:active:bg-slate-800 text-slate-900 dark:text-white border border-slate-300/80 dark:border-white/15 backdrop-blur-md flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-3 text-left">
                  <span className="w-8 h-8 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-black leading-tight">나만의 구단 창단</span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                      제11구단 직접 창단 · 2027 참가
                    </span>
                  </span>
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveModal('slots')}
              className="w-full min-h-[42px] px-4 py-2.5 rounded-xl bg-transparent hover:bg-slate-900/5 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 border border-slate-300/70 dark:border-white/12 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>저장된 커리어 목록{savedCareers.length > 0 ? ` (${savedCareers.length})` : ''}</span>
            </button>
          </div>

          {/* KBO 10개 구단 미니멀 엠블럼 그리드 */}
          <div className="pt-3 border-t border-slate-900/8 dark:border-white/10">
            <div className="grid grid-cols-5 gap-2">
              {TEAM_IDS.map((tid) => (
                <div
                  key={tid}
                  title={KBO_TEAMS[tid].name}
                  className="h-9 rounded-lg bg-white/80 dark:bg-white/[0.06] border border-slate-200/70 dark:border-white/10 flex items-center justify-center backdrop-blur-xs"
                >
                  <TeamLogo teamId={tid} size="xs" />
                </div>
              ))}
            </div>
          </div>
        </main>
      ) : (
        /* 메인 히어로 섹션 (깔끔한 2단 에디토리얼 데스크톱 구성) */
        <main className="relative z-10 flex-1 flex items-center">
          <div className="w-full max-w-6xl mx-auto px-6 sm:px-8 py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* 좌측: 정제된 타이포그래피 · 2종 핵심 모드 카드 · 10구단 엠블럼 리본 */}
              <div className="lg:col-span-7 space-y-8">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.26em] text-orange-600 dark:text-amber-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500 dark:bg-amber-400" />
                    <span>2027 KBO LEAGUE · FRONT OFFICE</span>
                  </div>
                  <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-black tracking-tight leading-[1.08] text-slate-950 dark:text-white">
                    KBO 단장 시뮬레이터
                  </h1>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300/90 max-w-lg">
                    실존 선수 DB와 10개 구단 체제로 시즌을 지휘하거나, 직접 제11구단을 창단해 우승 왕조를 세워보세요.
                  </p>
                </div>

                {/* 핵심 모드 선택 2열 카드 + 보조 슬롯 링크 */}
                <div className="space-y-3 max-w-xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={onStartNewGame}
                      className="group relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br from-orange-600 to-orange-500 hover:brightness-105 text-white text-left shadow-xl shadow-orange-950/25 transition-all cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="w-9 h-9 rounded-xl bg-white/18 flex items-center justify-center">
                          <Plus className="w-4 h-4" />
                        </span>
                        <ArrowRight className="w-4 h-4 opacity-80 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <div className="mt-4">
                        <div className="text-base font-black tracking-tight">일반 단장 모드</div>
                        <div className="text-xs text-white/80 font-medium mt-0.5">
                          기존 KBO 10개 구단 선택 시작
                        </div>
                      </div>
                    </button>

                    {onStartExpansionClub && (
                      <button
                        type="button"
                        onClick={onStartExpansionClub}
                        className="group relative overflow-hidden rounded-2xl p-4 bg-white/86 dark:bg-slate-900/78 hover:bg-white dark:hover:bg-slate-900/95 text-slate-950 dark:text-white border border-slate-200/90 dark:border-white/14 backdrop-blur-md text-left shadow-lg transition-all cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                            <ShieldCheck className="w-4 h-4" />
                          </span>
                          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-500 group-hover:translate-x-0.5 transition-all" />
                        </div>
                        <div className="mt-4">
                          <div className="text-base font-black tracking-tight">나만의 구단 창단</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                            제11구단 직접 창단 · 2027 참가
                          </div>
                        </div>
                      </button>
                    )}
                  </div>

                  {/* 보조 액션 바 (중복 제거 · 정돈된 1줄) */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveModal('slots')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/75 dark:bg-white/[0.06] hover:bg-white dark:hover:bg-white/12 text-slate-800 dark:text-slate-200 border border-slate-200/85 dark:border-white/12 text-xs font-bold backdrop-blur-sm transition-colors cursor-pointer"
                    >
                      <FolderOpen className="w-3.5 h-3.5 text-orange-500" />
                      <span>
                        저장된 커리어 목록{savedCareers.length > 0 ? ` (${savedCareers.length})` : ''}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveModal('import')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-transparent hover:bg-slate-900/5 dark:hover:bg-white/[0.07] text-slate-600 dark:text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>JSON 세이브 불러오기</span>
                    </button>
                  </div>
                </div>

                {/* 미니멀 KBO 10개 구단 엠블럼 리본 */}
                <div className="pt-5 border-t border-slate-900/10 dark:border-white/10 max-w-xl">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                      KBO LEAGUE CLUBS
                    </span>
                    <span className="text-[11px] font-mono-stats text-slate-500 dark:text-slate-400">
                      10 CLUBS · v18 DB
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {TEAM_IDS.map((tid) => (
                      <div
                        key={tid}
                        title={KBO_TEAMS[tid].name}
                        className="w-9 h-9 rounded-xl bg-white/82 dark:bg-white/[0.06] border border-slate-200/70 dark:border-white/10 flex items-center justify-center backdrop-blur-xs hover:-translate-y-0.5 transition-transform"
                      >
                        <TeamLogo teamId={tid} size="xs" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 우측: 단일 포커스 글래스 카드 (최근 커리어 이어하기 OR 2027 트로피 쇼케이스) */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-slate-200/85 dark:border-white/12 bg-white/88 dark:bg-slate-950/74 backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.28)] dark:shadow-[0_24px_70px_rgba(0,0,0,0.65)] overflow-hidden">
                  {lastPlayedCareer && latestTeam ? (
                    <>
                      <div
                        className="h-[3px] w-full"
                        style={{ backgroundColor: latestTeam.primaryColor }}
                      />
                      <div className="p-6 space-y-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-orange-600 dark:text-amber-400">
                            CONTINUE CAREER
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.08] text-[11px] font-mono-stats font-bold text-slate-600 dark:text-slate-300">
                            {lastPlayedCareer.season} 시즌
                          </span>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="w-15 h-15 rounded-2xl bg-slate-100/90 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 flex items-center justify-center shrink-0">
                            <TeamLogo teamId={lastPlayedCareer.playerTeamId} size="md" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-lg font-black text-slate-950 dark:text-white truncate">
                              {lastPlayedCareer.label}
                            </div>
                            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5 truncate">
                              {latestTeam.name} · {formatPhaseLabel(lastPlayedCareer.phase)}
                            </div>
                            <div className="text-xs font-mono-stats text-slate-500 dark:text-slate-400 mt-1">
                              {lastPlayedCareer.rank ? `${lastPlayedCareer.rank}위 · ` : ''}
                              {lastPlayedCareer.wins}승 {lastPlayedCareer.losses}패
                              {lastPlayedCareer.draws > 0 ? ` ${lastPlayedCareer.draws}무` : ''} ({latestWinPct})
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-200/80 dark:border-white/10 text-center">
                          <div>
                            <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                              진행 경기
                            </div>
                            <div className="text-sm font-black font-mono-stats text-slate-900 dark:text-white mt-0.5">
                              {lastPlayedCareer.gamesPlayed}/{lastPlayedCareer.totalRegularGames}G
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                              보유 자금
                            </div>
                            <div className="text-sm font-black font-mono-stats text-slate-900 dark:text-white mt-0.5">
                              {lastPlayedCareer.cashBalanceBillion !== null
                                ? `${lastPlayedCareer.cashBalanceBillion.toFixed(1)}억`
                                : '미확정'}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                              최근 저장
                            </div>
                            <div className="text-xs font-bold font-mono-stats text-slate-700 dark:text-slate-300 mt-1">
                              {lastPlayedCareer.updatedAt.slice(5, 10)}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onContinueCareer(lastPlayedCareer.careerId)}
                          className="w-full py-3.5 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 hover:opacity-92 font-extrabold text-sm flex items-center justify-center gap-2 transition-opacity cursor-pointer shadow-lg"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          <span>프런트 오피스 입장</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="h-[3px] w-full bg-gradient-to-r from-orange-500 via-amber-400 to-sky-500" />
                      <div className="p-6 space-y-5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-orange-600 dark:text-amber-400">
                            2027 KOREAN SERIES
                          </span>
                          <span className="text-[11px] font-mono-stats font-bold text-slate-500 dark:text-slate-400">
                            144G · 5강 PS
                          </span>
                        </div>

                        <div className="flex items-center gap-4">
                          <KoreanSeriesTrophyLogo size="md" season={2027} showCaption={false} />
                          <div className="space-y-1 min-w-0">
                            <div className="text-base font-black text-slate-950 dark:text-white">
                              2027 한국시리즈 우승 도전
                            </div>
                            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              1·2군 엔트리, FA 협상, 신인 드래프트, 재정 운영까지 실전 단장 시뮬레이션.
                            </p>
                          </div>
                        </div>

                        <div className="divide-y divide-slate-200/80 dark:divide-white/10 text-xs border-t border-slate-200/80 dark:border-white/10 pt-1">
                          <div className="py-2.5 flex items-center justify-between gap-2">
                            <span className="text-slate-500 dark:text-slate-400">선수 DB</span>
                            <span className="font-bold text-slate-900 dark:text-white font-mono-stats">
                              v18 재보정 · 731명
                            </span>
                          </div>
                          <div className="py-2.5 flex items-center justify-between gap-2">
                            <span className="text-slate-500 dark:text-slate-400">리그 규정</span>
                            <span className="font-bold text-slate-900 dark:text-white">
                              샐러리캡 · 아시아쿼터 · FA 보상
                            </span>
                          </div>
                          <div className="py-2.5 flex items-center justify-between gap-2">
                            <span className="text-slate-500 dark:text-slate-400">오프시즌</span>
                            <span className="font-bold text-slate-900 dark:text-white">
                              11R 드래프트 · 스프링캠프 · 8단계 결산
                            </span>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* 미니멀 하단 푸터 */}
      <footer className="relative z-10 w-full border-t border-slate-900/8 dark:border-white/8 bg-white/60 dark:bg-slate-950/50 backdrop-blur-md">
        <div
          className={
            isMobileUi
              ? 'px-4 py-2.5 flex items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400 mobile-safe-bottom'
              : 'max-w-6xl mx-auto px-6 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400'
          }
        >
          <span>KBO GM 2027 · Front Office Simulation</span>
          <span className="font-mono-stats">자동 저장 · JSON 백업 지원</span>
        </div>
      </footer>

      {/* ================= MODAL: 저장된 게임 슬롯 목록 ================= */}
      {activeModal === 'slots' && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <FolderOpen className="w-4 h-4 text-orange-500" />
                <span>저장된 커리어 슬롯 ({savedCareers.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 max-h-[65vh] overflow-y-auto space-y-2.5">
              {savedCareers.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  저장된 게임 슬롯이 없습니다. 새 게임을 시작해보세요.
                </div>
              ) : (
                savedCareers.map((slot) => {
                  const team = KBO_TEAMS[slot.playerTeamId];
                  const isEditing = editingCareerId === slot.careerId;
                  return (
                    <div
                      key={slot.careerId}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <TeamLogo teamId={slot.playerTeamId} size="sm" />
                        <div className="min-w-0 flex-1">
                          {isEditing ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={editingName}
                                onChange={(e) => setEditingName(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') commitRename(slot.careerId);
                                  if (e.key === 'Escape') setEditingCareerId(null);
                                }}
                                autoFocus
                                className="px-2 py-1 text-xs rounded border border-orange-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white w-48"
                              />
                              <button
                                type="button"
                                onClick={() => commitRename(slot.careerId)}
                                className="p-1 rounded bg-emerald-600 text-white"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="font-bold text-sm text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                              <span
                                className={`px-1.5 py-px rounded text-[10px] font-bold shrink-0 ${
                                  slot.leagueMode === 'EXPANSION_11'
                                    ? 'bg-sky-500/20 text-sky-700 dark:text-sky-300'
                                    : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {slot.leagueMode === 'EXPANSION_11' ? '11구단 창단' : '10구단 일반'}
                              </span>
                              <span
                                className={`px-1.5 py-px rounded text-[10px] font-bold shrink-0 ${
                                  slot.slotKind === 'manual'
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                                }`}
                              >
                                {slot.slotKind === 'manual' ? '수동' : '자동'}
                              </span>
                              <span className="truncate">{slot.label}</span>
                              {typeof slot.compressedBytes === 'number' && slot.compressedBytes > 0 && (
                                <span className="text-[10px] font-mono-stats text-slate-400 shrink-0">
                                  ({formatStorageBytes(slot.compressedBytes)})
                                </span>
                              )}
                            </div>
                          )}
                          <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 font-mono-stats">
                            <span>{slot.customClubName || team.name}</span>
                            <span>·</span>
                            <span>
                              {slot.season}시즌 {slot.gamesPlayed}G ({slot.wins}승 {slot.losses}패)
                            </span>
                            <span>·</span>
                            <span>{formatPhaseLabel(slot.phase)}</span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {slot.updatedAt.slice(0, 16).replace('T', ' ')}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCareerId(slot.careerId);
                            setEditingName(slot.label);
                          }}
                          title="슬롯 이름 변경"
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCareer(slot.careerId)}
                          title="슬롯 삭제"
                          className="p-2 rounded-lg border border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-600 dark:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveModal(null);
                            onContinueCareer(slot.careerId);
                          }}
                          className="px-3.5 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold cursor-pointer"
                        >
                          불러오기
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: JSON 세이브 불러오기 ================= */}
      {activeModal === 'import' && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Upload className="w-4 h-4 text-orange-500" />
                <span>JSON 세이브 파일 불러오기</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-600 dark:text-slate-400">
                  백업한 .json 파일을 선택하거나 내용을 붙여넣으세요.
                </span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  파일 선택
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
              <textarea
                rows={7}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder='{"careerId": "...", "season": 2027, ...}'
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-xs font-mono text-slate-900 dark:text-slate-100"
              />
              {importError && (
                <div className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {importError}
                </div>
              )}
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={handleImportSubmit}
                  className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold"
                >
                  가져오기 및 실행
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: 환경 설정 ================= */}
      {activeModal === 'settings' && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Settings className="w-4 h-4 text-orange-500" />
                <span>환경 설정</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioManager.stopAllActiveEvents();
                  setActiveModal(null);
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 max-h-[82vh] overflow-y-auto space-y-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">화면 테마</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    라이트 / 다크 모드를 선택합니다.
                  </div>
                </div>
                <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
                    className={`px-3 py-1.5 ${
                      !isDark
                        ? 'bg-orange-600 text-white'
                        : 'bg-transparent text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    라이트
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
                    className={`px-3 py-1.5 ${
                      isDark
                        ? 'bg-orange-600 text-white'
                        : 'bg-transparent text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    다크
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-orange-500" />
                    <span>화면 UI 모드</span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    자동(PC는 기존 화면, 모바일은 전용 UI) / 모바일 UI / PC UI 중 선택합니다.
                  </div>
                </div>
                <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-xs font-bold shrink-0">
                  {(
                    [
                      { id: 'auto', label: '자동' },
                      { id: 'mobile', label: '모바일' },
                      { id: 'desktop', label: 'PC' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({ ...settings, uiMode: opt.id })}
                      className={`px-2.5 py-1.5 cursor-pointer ${
                        currentUiMode === opt.id
                          ? 'bg-orange-600 text-white'
                          : 'bg-transparent text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">세부 기록 컬럼 기본 표시</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    로스터 테이블에서 확장 스탯을 기본으로 펼칩니다.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showDetailedColumnsByDefault}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      showDetailedColumnsByDefault: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-orange-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-orange-500" />
                      <span>프리게임 에디터</span>
                      {preGameChangeCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-orange-500/15 text-orange-700 dark:text-orange-300 text-[10px] font-mono-stats">
                          수정 {preGameChangeCount}건 적용 대기
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      새 게임 시작 시 반영되는 KBO 선수·해외파·신규 선수·구단 재정 초기 DB를 편집합니다.
                    </div>
                  </div>
                  {onOpenPreGameEditor && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModal(null);
                        onOpenPreGameEditor();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                    >
                      에디터 열기
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">새 게임 인게임 에디터 기본 허용</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      새 게임 시작 화면에서 인게임 에디터 사용 옵션을 기본 선택 상태로 둡니다.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(settings.editorDefaultEnabled)}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        editorDefaultEnabled: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-orange-600"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <SoundSettingsPanel compact />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    audioManager.stopAllActiveEvents();
                    setActiveModal(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
