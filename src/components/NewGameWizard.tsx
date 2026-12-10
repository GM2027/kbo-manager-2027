import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Lock, MapPin, Play, Shield, Sliders, Trophy, Unlock, Wallet, Home, Gauge } from 'lucide-react';
import { TEAM_STARTING_CASH_BILLION } from '../data/financesData';
import { FINAL_STANDINGS_2026_ORDER, KBO_TEAMS } from '../data/kboTeams';
import { DIFFICULTY_CONFIG, SELECTABLE_DIFFICULTIES } from '../engine/deepFranchise';
import { countPreGameEditorChanges, loadPreGameEditorStore } from '../storage/editorStorage';
import { GameDifficulty, TeamId, UiLayoutMode } from '../types/kbo';
import { useMobileUi } from '../hooks/useMobileUi';
import { TeamLogo } from './TeamLogo';
import stadiumBgImg from '../assets/images/title_kbo_stadium_hero_1795524143792.jpg';
import {
  BroadcastHeading,
  ChallengeStars,
  team2026Summary,
  teamChallengeLevel,
  teamColors,
  teamEnglishName,
  teamStadiumImage,
} from './gmFlowShared';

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


/** 사진 로딩 실패 시 팀 컬러 그라데이션만 남기는 배경 이미지 */
const StadiumBg: React.FC<{ teamId: TeamId; className?: string }> = ({ teamId, className = '' }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      src={teamStadiumImage(teamId)}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className={`absolute inset-0 w-full h-full object-cover ${className}`}
    />
  );
};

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
  const gridRef = useRef<HTMLDivElement>(null);
  const setupRef = useRef<HTMLDivElement>(null);
  const gmInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onPreviewTeamColor?.(selectedTeam);
  }, [selectedTeam, onPreviewTeamColor]);

  const teamInfo = KBO_TEAMS[selectedTeam];
  const cashOf = (tid: TeamId) =>
    typeof preGameStore.clubCashOverrides[tid] === 'number' ? preGameStore.clubCashOverrides[tid]! : TEAM_STARTING_CASH_BILLION[tid];
  const selectedCash = cashOf(selectedTeam);
  const colors = teamColors(selectedTeam);
  const record = team2026Summary(selectedTeam);
  const challenge = teamChallengeLevel(selectedTeam);
  const order = FINAL_STANDINGS_2026_ORDER;
  const cycleTeam = (dir: 1 | -1) => {
    const idx = order.indexOf(selectedTeam);
    setSelectedTeam(order[(idx + dir + order.length) % order.length]);
  };

  const handleStart = async () => {
    if (starting) return;
    setStarting(true);
    try {
      await onConfirmStart(selectedTeam, gmName, difficulty, editorEnabled);
    } finally {
      setStarting(false);
    }
  };

  return (
    // 구단 선택 화면은 방송 그래픽 스타일의 다크 톤으로 고정
    <div className="dark relative min-h-screen bg-[#060a14] text-slate-100 flex flex-col">
      {/* 팀 선택 화면 전체 배경: 야간 야구장 (어둡게 처리) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <img
          src={stadiumBgImg}
          alt=""
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060a14]/45 via-[#060a14]/65 to-[#060a14]/88" />
      </div>
      <div className="h-1 w-full transition-all duration-300" style={{ background: `linear-gradient(90deg, ${colors.primary}, ${colors.bright})` }} />
      <header className="border-b border-white/10 bg-[#070c18]/95 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-300 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>타이틀로 돌아가기</span>
          </button>
          <div className="text-xs font-semibold text-slate-400 flex items-center gap-2 min-w-0">
            <span className="truncate">{isMobileUi ? '2027 구단 선택' : '새 게임 시작 · 2027시즌 구단 선택 (2027-01-01 개시)'}</span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold shrink-0" style={{ color: colors.bright }}>
              <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: colors.primary }} />
              {teamInfo.shortName} 컬러 테마 적용
            </span>
          </div>
        </div>
      </header>

      <main className={`relative z-10 flex-1 w-full ${isMobileUi ? 'pb-36' : 'pb-10'}`}>
        {/* ── CHOOSE YOUR CLUB 배너 (구단 깃발) ───────────────────────── */}
        <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#0b1530] to-[#060a14]">
          <div className="absolute inset-0 opacity-40 bg-[radial-gradient(ellipse_at_50%_0%,rgba(96,165,250,0.35),transparent_65%)]" />
          <div className="relative max-w-6xl mx-auto px-4 pt-6 sm:pt-8">
            <BroadcastHeading
              align="center"
              title="Choose Your Club"
              subtitle="당신의 팀을 선택하세요"
              titleClassName="text-[clamp(26px,4.6vw,48px)]"
            />
            {/* 깃발 줄 */}
            <div className="relative mt-5 sm:mt-6 pb-3">
              <div className="absolute left-0 right-0 top-1 h-[2px] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
              <div className="flex justify-center gap-1.5 sm:gap-2.5 overflow-x-auto no-scrollbar px-1">
                {order.map((tid) => {
                  const c = teamColors(tid);
                  const active = tid === selectedTeam;
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => setSelectedTeam(tid)}
                      aria-label={`${KBO_TEAMS[tid].name} 깃발`}
                      className={`relative shrink-0 w-[52px] sm:w-[78px] h-[78px] sm:h-[112px] pt-3 cursor-pointer transition-transform duration-300 ${
                        active ? 'translate-y-1 scale-105' : 'hover:translate-y-0.5 opacity-85 hover:opacity-100'
                      }`}
                    >
                      <div
                        className="w-full h-full flex items-start justify-center pt-2 sm:pt-3 shadow-[0_10px_24px_rgba(0,0,0,0.5)]"
                        style={{
                          background: `linear-gradient(180deg, ${c.primary} 0%, ${c.secondary} 140%)`,
                          clipPath: 'polygon(0 0, 100% 0, 100% 78%, 50% 100%, 0 78%)',
                          boxShadow: active ? `0 0 0 2px ${c.bright}` : undefined,
                        }}
                      >
                        <div className="w-9 h-9 sm:w-14 sm:h-14 rounded-full bg-white/95 flex items-center justify-center p-1">
                          <TeamLogo teamId={tid} size="lg" bare className="!w-full !h-full" />
                        </div>
                      </div>
                      {active && (
                        <span
                          className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-1.5 h-1.5 rounded-full"
                          style={{ background: c.bright, boxShadow: `0 0 10px ${c.bright}` }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
          {/* ── 팀 선택 그리드 ─────────────────────────────────────── */}
          <section ref={gridRef} className="scroll-mt-20">
            <div className="flex items-end justify-between gap-2 mb-3">
              <div className="flex items-baseline gap-2.5 shrink-0">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white whitespace-nowrap">팀 선택</h1>
                <span className="text-xs sm:text-sm font-bold italic text-slate-400 whitespace-nowrap">Choose Your Club</span>
              </div>
              <div className="hidden sm:block text-xs font-medium text-slate-400 tabular-nums text-right">2026 최종 순위순 · 시즌 2027 · 144경기 · 731명 DB</div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
              {order.map((tid) => {
                const info = KBO_TEAMS[tid];
                const c = teamColors(tid);
                const active = tid === selectedTeam;
                const rank = team2026Summary(tid)?.finalRank;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => setSelectedTeam(tid)}
                    className={`group relative h-[118px] sm:h-[132px] rounded-xl overflow-hidden text-left cursor-pointer transition-all duration-200 ${
                      active ? 'scale-[1.02]' : 'hover:-translate-y-0.5'
                    }`}
                    style={{
                      boxShadow: active
                        ? `0 0 0 2px ${c.bright}, 0 12px 32px -8px ${c.primary}aa`
                        : '0 0 0 1px rgba(255,255,255,0.12), 0 8px 20px -10px rgba(0,0,0,0.8)',
                    }}
                  >
                    <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${c.secondary}, ${c.primary})` }} />
                    <StadiumBg teamId={tid} className="opacity-55 group-hover:opacity-70 transition-opacity duration-300 group-hover:scale-105" />
                    <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.05) 0%, ${c.secondary}e6 92%)` }} />
                    <div className="absolute inset-x-0 top-0 h-[3px]" style={{ background: c.primary }} />
                    {rank != null && (
                      <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-black/55 text-[10px] font-black text-white/90 tabular-nums">
                        2026 {rank}위
                      </span>
                    )}
                    {active && (
                      <span className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center" style={{ background: c.bright }}>
                        <Check className="w-3.5 h-3.5 text-white" />
                      </span>
                    )}
                    <div className="absolute inset-x-0 top-[18%] flex justify-center">
                      <div className="drop-shadow-[0_6px_14px_rgba(0,0,0,0.55)] transition-transform duration-300 group-hover:scale-110">
                        <TeamLogo teamId={tid} size="lg" bare className="!w-14 !h-14 sm:!w-16 sm:!h-16" />
                      </div>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 px-2.5 pb-2 text-center">
                      <div className="text-[12px] sm:text-[13px] font-black text-white truncate">{info.name}</div>
                      <div className="text-[10px] font-bold text-white/65 truncate">{info.city}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* ── 선택 구단 상세 ─────────────────────────────────────── */}
          <section className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#0a1020] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
            <div className="grid grid-cols-1 md:grid-cols-[1.15fr_1fr] min-h-[300px]">
              {/* 좌: 구장 사진 + 팀 컬러 사선 패널 + 대형 로고 */}
              <div className="relative min-h-[220px] md:min-h-[300px] overflow-hidden">
                <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${colors.secondary}, ${colors.primary})` }} />
                <StadiumBg key={selectedTeam} teamId={selectedTeam} />
                <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-black/10 to-[#0a1020]/90" />
                <div
                  className="absolute inset-y-0 right-[-12%] w-[62%]"
                  style={{
                    background: `linear-gradient(160deg, ${colors.primary}f2 0%, ${colors.primary}cc 55%, ${colors.secondary}ee 100%)`,
                    clipPath: 'polygon(28% 0, 100% 0, 100% 100%, 0 100%)',
                  }}
                />
                <div className="absolute inset-y-0 right-[4%] w-[52%] flex items-center justify-center">
                  <div key={selectedTeam} className="drop-shadow-[0_18px_40px_rgba(0,0,0,0.55)] animate-[ngLogoIn_500ms_cubic-bezier(.22,1,.36,1)_both]">
                    <div className="w-32 h-32 sm:w-44 sm:h-44 rounded-full bg-white/95 ring-4 ring-white/30 flex items-center justify-center p-4">
                      <TeamLogo teamId={selectedTeam} size="xl" bare className="!w-full !h-full" />
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => cycleTeam(-1)}
                  aria-label="이전 구단"
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </div>

              {/* 우: 구단 정보 */}
              <div className="relative p-5 sm:p-7 flex flex-col justify-between gap-5">
                <button
                  type="button"
                  onClick={() => cycleTeam(1)}
                  aria-label="다음 구단"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="pr-10">
                  <div className="text-[clamp(24px,3.4vw,38px)] font-black italic text-white leading-tight">{teamInfo.name}</div>
                  <div className="text-sm font-bold italic tracking-wide text-slate-400">{teamEnglishName(selectedTeam)}</div>
                  <div className="mt-3 h-[2px] w-24" style={{ background: `linear-gradient(90deg, ${colors.bright}, transparent)` }} />
                  <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-sm">
                    {[
                      { icon: MapPin, k: '연고지', v: teamInfo.city },
                      { icon: Home, k: '홈구장', v: teamInfo.stadium },
                      {
                        icon: Trophy,
                        k: '최근 성적',
                        v: record
                          ? `2026시즌 ${record.finalRank}위 (${record.wins}승${record.draws > 0 ? ` ${record.draws}무` : ''} ${record.losses}패)`
                          : '창단 첫 시즌',
                      },
                      { icon: Wallet, k: '시작 자금', v: `${selectedCash}억 원` },
                    ].map(({ icon: Icon, k, v }) => (
                      <React.Fragment key={k}>
                        <dt className="flex items-center gap-1.5 text-slate-400 font-bold whitespace-nowrap">
                          <Icon className="w-3.5 h-3.5" style={{ color: colors.bright }} /> {k}
                        </dt>
                        <dd className="text-white font-extrabold">{v}</dd>
                      </React.Fragment>
                    ))}
                    <dt className="flex items-center gap-1.5 text-slate-400 font-bold whitespace-nowrap">
                      <Gauge className="w-3.5 h-3.5" style={{ color: colors.bright }} /> 선택 난이도
                    </dt>
                    <dd className="text-white font-extrabold flex items-center gap-2">
                      <ChallengeStars stars={challenge.stars} /> <span className="text-slate-300 text-xs">({challenge.label})</span>
                    </dd>
                  </dl>
                  {record?.note && <p className="mt-3 text-[11px] text-slate-400 leading-relaxed">{record.note}</p>}
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 text-sm font-bold text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> 다른 구단 보기
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setupRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      window.setTimeout(() => gmInputRef.current?.focus({ preventScroll: true }), 450);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-black text-white cursor-pointer shadow-lg hover:brightness-110"
                    style={{ background: `linear-gradient(90deg, ${colors.primary}, ${colors.bright})` }}
                  >
                    이 팀으로 시작 <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          <div ref={setupRef} className="scroll-mt-20 space-y-5">
            {/* Difficulty Selector (#6: 기본 추천 '어려움') */}
            <div className="border border-white/10 bg-[#0a1020] rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                  <Shield className="w-4 h-4" style={{ color: colors.bright }} />
                  <span>프런트 운영 난이도 선택</span>
                </div>
                <span className="text-[11px] text-slate-400">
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
                      className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        active ? 'bg-white/[0.06]' : 'border-white/10 hover:bg-white/[0.04]'
                      }`}
                      style={active ? { borderColor: colors.bright } : undefined}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-white">{cfg.label}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono-stats font-bold px-1.5 py-0.5 rounded bg-white/10 text-slate-300">
                            외인 갱신 {cfg.maxForeignMarketRefreshesPerSeason}회
                          </span>
                          {active && <Check className="w-3.5 h-3.5" style={{ color: colors.bright }} />}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{cfg.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Editor Usage Selector */}
            <div className="border border-white/10 bg-[#0a1020] rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                  <Sliders className="w-4 h-4" style={{ color: colors.bright }} />
                  <span>에디터 사용 여부 선택</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-slate-400">
                    {preGameChangeCount > 0 ? (
                      <span className="text-orange-400 font-bold">프리게임 수정 {preGameChangeCount}건 새 게임 자동 반영</span>
                    ) : (
                      '프리게임 수정 없음 (기본 DB)'
                    )}
                  </span>
                  {onOpenPreGameEditor && (
                    <button
                      type="button"
                      onClick={onOpenPreGameEditor}
                      className="px-2.5 py-1 rounded border border-orange-500/40 bg-orange-950/40 text-orange-300 hover:bg-orange-900/50 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Sliders className="w-3 h-3" />
                      <span>프리게임 에디터</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  {
                    on: false,
                    icon: <Lock className="w-3.5 h-3.5 text-slate-400" />,
                    title: '인게임 에디터 미사용 (정통 모드)',
                    desc: '진행 중인 세이브의 선수 능력치·계약·재정 실시간 수정을 잠급니다. (프리게임 수정사항은 새 게임 시작 시 정상 반영)',
                  },
                  {
                    on: true,
                    icon: <Unlock className="w-3.5 h-3.5 text-orange-400" />,
                    title: '인게임 에디터 사용 허용',
                    desc: '시즌 진행 중 [리그 · 관리 → 에디터 · 설정]에서 선수·신규 생성·병역·계약·재정을 수정하고 이력 복구를 사용할 수 있습니다.',
                  },
                ].map((opt) => {
                  const active = editorEnabled === opt.on;
                  return (
                    <button
                      key={String(opt.on)}
                      type="button"
                      onClick={() => setEditorEnabled(opt.on)}
                      className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        active ? 'bg-white/[0.06]' : 'border-white/10 hover:bg-white/[0.04]'
                      }`}
                      style={active ? { borderColor: colors.bright } : undefined}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-white inline-flex items-center gap-1.5">
                          {opt.icon}
                          <span>{opt.title}</span>
                        </span>
                        {active && <Check className="w-3.5 h-3.5" style={{ color: colors.bright }} />}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Team + GM Name + Start CTA */}
            {!isMobileUi && (
              <div
                className="relative overflow-hidden rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border"
                style={{ borderColor: `${colors.bright}66`, background: `linear-gradient(90deg, ${colors.primary}33, #0a1020 55%)` }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-white/95 flex items-center justify-center p-1.5">
                    <TeamLogo teamId={selectedTeam} size="lg" bare className="!w-full !h-full" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">
                      선택 구단 · 난이도 {DIFFICULTY_CONFIG[difficulty].label} · {editorEnabled ? '인게임 에디터 ON' : '정통 모드 (에디터 OFF)'}
                    </div>
                    <div className="text-base font-black text-white">
                      {teamInfo.name} · <span className="font-mono-stats text-emerald-400">{selectedCash}억 원</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <input
                    ref={gmInputRef}
                    type="text"
                    value={gmName}
                    onChange={(e) => setGmName(e.target.value)}
                    placeholder="단장 이름 (선택 입력)"
                    maxLength={16}
                    className="px-3 py-2 text-sm rounded-lg border border-white/15 bg-black/30 text-white placeholder:text-slate-500 focus:outline-none focus:border-white/40"
                  />
                  <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 text-sm font-bold rounded-lg border border-white/15 text-slate-300 hover:bg-white/10 cursor-pointer"
                  >
                    취소
                  </button>
                  <button
                    type="button"
                    disabled={starting}
                    onClick={handleStart}
                    className="px-5 py-2 text-sm font-black rounded-lg text-white flex items-center justify-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shadow-lg hover:brightness-110"
                    style={{ background: `linear-gradient(90deg, ${colors.primary}, ${colors.bright})` }}
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>{starting ? '구단 준비 중...' : '단장 취임 시작'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {isMobileUi && (
        <div className="fixed bottom-0 inset-x-0 z-30 border-t border-white/10 bg-[#070c18]/95 backdrop-blur-md px-3.5 py-3 shadow-[0_-6px_24px_rgba(0,0,0,0.5)] mobile-safe-bottom space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-white/95 flex items-center justify-center p-0.5 shrink-0">
                <TeamLogo teamId={selectedTeam} size="sm" bare className="!w-full !h-full" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-black text-white truncate">
                  {teamInfo.name} · <span className="font-mono-stats text-emerald-400">{selectedCash}억</span>
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  난이도 {DIFFICULTY_CONFIG[difficulty].label} · {editorEnabled ? '에디터 ON' : '정통 모드'}
                </div>
              </div>
            </div>
            <input
              ref={isMobileUi ? gmInputRef : undefined}
              type="text"
              value={gmName}
              onChange={(e) => setGmName(e.target.value)}
              placeholder="단장 이름"
              maxLength={16}
              className="w-32 px-2.5 py-1.5 text-xs rounded-lg border border-white/15 bg-black/30 text-white placeholder:text-slate-500 focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled={starting}
            onClick={handleStart}
            className="w-full min-h-[44px] px-4 py-2.5 text-sm font-extrabold rounded-xl text-white flex items-center justify-center gap-2 disabled:opacity-60"
            style={{ background: `linear-gradient(90deg, ${colors.primary}, ${colors.bright})` }}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{starting ? '구단 준비 중...' : `${teamInfo.shortName} 단장 취임 시작`}</span>
          </button>
        </div>
      )}
      <style>{`@keyframes ngLogoIn { from { opacity: 0; transform: scale(.82) } to { opacity: 1; transform: scale(1) } } .no-scrollbar::-webkit-scrollbar{display:none} .no-scrollbar{scrollbar-width:none}`}</style>
    </div>
  );
};
