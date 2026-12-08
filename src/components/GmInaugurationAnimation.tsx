import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Camera,
  FastForward,
  MapPin,
  Mic,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { audioManager } from '../audio/audioManager';
import { KBO_TEAMS } from '../data/kboTeams';
import { resolveChampionshipClubTheme } from '../engine/championshipCinematicEngine';
import { getClubTitleCount } from '../engine/leagueLifeEngine';
import { CareerSave, TeamId } from '../types/kbo';
import { resolvePublicAssetUrl } from '../utils/assetUrl';
import {
  buildDefaultExpansionLogoDataUrl,
  getActiveExpansionProfile,
} from '../utils/expansionClubRegistry';

interface GmInaugurationAnimationProps {
  career: CareerSave;
  onComplete: () => void;
}

type InaugPhase = 'arrival' | 'appointment' | 'press';

const DEFAULT_STADIUM_BY_TEAM: Record<TeamId, string> = {
  LG: '/stadiums/lg/existing.webp',
  두산: '/stadiums/doosan/existing.webp',
  한화: '/stadiums/hanwha/existing.webp',
  삼성: '/stadiums/samsung/existing.webp',
  KIA: '/stadiums/kia/existing.webp',
  SSG: '/stadiums/ssg/existing.webp',
  KT: '/stadiums/kt/existing.webp',
  롯데: '/stadiums/lotte/existing.webp',
  NC: '/stadiums/nc/existing.webp',
  키움: '/stadiums/kiwoom/existing.webp',
  신생: '/stadiums/expansion/existing.webp',
};

const INAUGURAL_PLEDGES = [
  {
    id: 'title',
    tag: '우승 선언',
    quote: '팬 여러분께 반드시 한국시리즈 우승 트로피를 안겨드리겠습니다.',
  },
  {
    id: 'dynasty',
    tag: '왕조·육성',
    quote: '탄탄한 팜 육성과 데이터 야구로 10년 강팀의 기틀을 다지겠습니다.',
  },
  {
    id: 'spirit',
    tag: '투혼·감동',
    quote: '매 경기 끝까지 포기하지 않는 야구로 팬들의 성원에 보답하겠습니다.',
  },
] as const;

/**
 * 새 커리어 시작 시 구단 선택 → 구단 아이덴티티 인트로 직후 재생되는
 * 신임 단장 공식 취임식 & 기자회견 방송 시네마틱
 * - 실제 구단 공식 로고, 홈구장 이미지, 구단 공식 컬러 테마, 감독·주장·구단 목표 데이터를 그대로 활용
 * - 건너뛰기, 다시 재생, 모션 감소, 음소거, 취임 일성 선택 지원
 */
export const GmInaugurationAnimation: React.FC<GmInaugurationAnimationProps> = ({
  career,
  onComplete,
}) => {
  const teamId = career.playerTeamId;
  const info = KBO_TEAMS[teamId];
  const expProfile = teamId === '신생' ? career.expansion?.profile ?? getActiveExpansionProfile() : null;
  const theme = useMemo(() => resolveChampionshipClubTheme(teamId, career), [teamId, career]);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [muted, setMuted] = useState<boolean>(() => !audioManager.getSettings().masterEnabled);
  const [phase, setPhase] = useState<InaugPhase>(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ? 'press'
      : 'arrival'
  );
  const [playNonce, setPlayNonce] = useState(0);
  const [logoIdx, setLogoIdx] = useState(0);
  const [selectedPledgeId, setSelectedPledgeId] = useState<(typeof INAUGURAL_PLEDGES)[number]['id']>('title');

  const clubName = expProfile?.name || info.name;
  const clubEnglish = (expProfile?.englishName || `${info.shortName} BASEBALL CLUB`).toUpperCase();
  const rawGm = career.gmName?.trim();
  const gmDisplayName =
    rawGm && rawGm !== '단장'
      ? rawGm.endsWith('단장')
        ? rawGm
        : `${rawGm} 단장`
      : '신임 단장';

  const totalTitles = useMemo(() => getClubTitleCount(career, teamId), [career, teamId]);

  const { managerName, captainLabel, stadiumName, stadiumImageUrl, clubGoalLabel, logoUrls } = useMemo(() => {
    const teamCoaches = career.coaches?.[teamId] ?? [];
    const mgr = teamCoaches.find((c) => c.role === '감독')?.name ?? '감독 선임 예정';

    const capId = career.teams?.[teamId]?.leadership?.captainPlayerId;
    const capPlayer = capId ? career.players[capId] : undefined;
    const starFallback = Object.values(career.players)
      .filter((p) => p.teamId === teamId && p.rosterTier === '1군')
      .sort((a, b) => b.ability - a.ability)[0];
    const capLabel = capPlayer
      ? `${capPlayer.name} (${capPlayer.position})`
      : starFallback
      ? `${starFallback.name} (${starFallback.position})`
      : '창단 선수단 구성 예정';

    const curStadId = career.stadiumSystem?.teamOps?.[teamId]?.currentStadiumId;
    const curStad = curStadId ? career.stadiumSystem?.stadiums?.[curStadId] : undefined;
    const stadImg =
      curStad?.imagePath ||
      (teamId === '신생' && expProfile?.stadiumImagePath ? expProfile.stadiumImagePath : undefined) ||
      DEFAULT_STADIUM_BY_TEAM[teamId];
    const stadName =
      curStad?.name ||
      (teamId === '신생' && expProfile?.stadiumName ? expProfile.stadiumName : undefined) ||
      info.stadium;

    const goal =
      expProfile?.clubGoal ||
      career.ownerEval?.targetRankLabel ||
      `${career.season}시즌 포스트시즌 진출 및 우승 도전`;

    const expLogo = expProfile
      ? expProfile.assets?.mainLogoUrl?.trim() || buildDefaultExpansionLogoDataUrl(expProfile, 'main')
      : undefined;
    const urls = (expLogo ? [expLogo, ...info.logoUrls] : info.logoUrls).map((u) =>
      resolvePublicAssetUrl(u)
    );

    return {
      managerName: mgr,
      captainLabel: capLabel,
      stadiumName: stadName,
      stadiumImageUrl: resolvePublicAssetUrl(stadImg),
      clubGoalLabel: goal,
      logoUrls: urls,
    };
  }, [career, teamId, expProfile, info]);

  useEffect(() => {
    return audioManager.subscribe((s) => setMuted(!s.masterEnabled));
  }, []);

  useEffect(() => {
    setLogoIdx(0);
  }, [teamId]);

  // 3-Act Inauguration Choreography
  useEffect(() => {
    if (reducedMotion) {
      setPhase('press');
      return;
    }
    setPhase('arrival');
    audioManager.play('gm_inauguration');

    const t1 = window.setTimeout(() => setPhase('appointment'), 1250);
    const t2 = window.setTimeout(() => setPhase('press'), 3100);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      audioManager.stopEvent('gm_inauguration');
    };
  }, [playNonce, reducedMotion]);

  const handleToggleMute = useCallback(() => {
    const next = audioManager.toggleMasterMute();
    setMuted(!next.masterEnabled);
    if (!next.masterEnabled) {
      audioManager.stopEvent('gm_inauguration');
    }
  }, []);

  const handleSkip = useCallback(() => {
    audioManager.stopEvent('gm_inauguration');
    setPhase('press');
  }, []);

  const handleReplay = useCallback(() => {
    audioManager.stopEvent('gm_inauguration');
    setReducedMotion(false);
    setPhase('arrival');
    setPlayNonce((n) => n + 1);
  }, []);

  const handleEnterOffice = useCallback(() => {
    audioManager.stopEvent('gm_inauguration');
    onComplete();
  }, [onComplete]);

  const showAppointment = phase === 'appointment' || phase === 'press';
  const showPressPanel = phase === 'press';
  const currentLogo = logoUrls[logoIdx];
  const activePledge = INAUGURAL_PLEDGES.find((p) => p.id === selectedPledgeId) ?? INAUGURAL_PLEDGES[0];

  return (
    <div
      className="fixed inset-0 z-[85] bg-[#04070e] text-white overflow-hidden select-none flex flex-col justify-between"
      style={{
        ['--ks-chrome-tint' as string]: theme.chromeTintHex,
        ['--ks-chrome-glow' as string]: `rgba(${theme.glowRgb}, 0.5)`,
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`${clubName} ${gmDisplayName} 공식 취임식`}
    >
      {/* LAYER 0: Home Stadium Cinematic Backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          key={`inaug-cam-${playNonce}`}
          className={`absolute inset-[-4%] ${reducedMotion ? '' : 'ks-cine-camera-zoom'}`}
        >
          <img
            src={stadiumImageUrl}
            alt={stadiumName}
            className="w-full h-full object-cover object-center opacity-35 brightness-75 saturate-110"
            draggable={false}
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 72% 58% at 50% 36%, rgba(${theme.glowRgb}, 0.42) 0%, rgba(${theme.secondaryGlowRgb}, 0.14) 44%, rgba(5, 9, 18, 0.92) 78%, #03050a 100%)`,
          }}
        />
      </div>

      {/* LAYER 1: Volumetric Press-Room Spotlights & Subtle Camera Shutter Flashes */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className={`absolute -top-[18%] left-[10%] w-[42vw] max-w-[560px] h-[120vh] origin-top blur-2xl ${
            reducedMotion ? 'opacity-35 -rotate-16' : 'ks-cine-beam-left'
          }`}
          style={{
            background: `linear-gradient(180deg, rgba(${theme.glowRgb}, 0.5) 0%, rgba(${theme.glowRgb}, 0.12) 55%, transparent 100%)`,
            clipPath: 'polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%)',
          }}
        />
        <div
          className={`absolute -top-[18%] right-[10%] w-[42vw] max-w-[560px] h-[120vh] origin-top blur-2xl ${
            reducedMotion ? 'opacity-30 rotate-16' : 'ks-cine-beam-right'
          }`}
          style={{
            background: `linear-gradient(180deg, rgba(${theme.secondaryGlowRgb}, 0.42) 0%, rgba(${theme.secondaryGlowRgb}, 0.10) 55%, transparent 100%)`,
            clipPath: 'polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%)',
          }}
        />
        {!reducedMotion && phase !== 'press' && (
          <div
            className="gm-inaug-flash absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 26% 32%, rgba(255,255,255,0.65) 0%, transparent 45%), radial-gradient(circle at 74% 28%, rgba(255,255,255,0.55) 0%, transparent 42%)',
            }}
          />
        )}
      </div>

      {/* Film Grain & Broadcast Vignette */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-10 ks-cine-film-grain" />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            'radial-gradient(ellipse 82% 76% at 50% 48%, transparent 46%, rgba(2, 4, 10, 0.80) 100%)',
        }}
      />

      {/* TOP BROADCAST BREAKING SLATE & UTILITY CONTROLS */}
      <div className="relative z-20 w-full px-4 sm:px-8 pt-4 sm:pt-6 flex items-start justify-between gap-3">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/50 border border-white/15 backdrop-blur-md text-[11px] font-bold tracking-wider text-white/90">
          <span
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: theme.primaryHex, boxShadow: `0 0 10px ${theme.primaryHex}` }}
          />
          <span>LIVE · {career.season} KBO 신임 단장 취임식</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-no-click-sound="true"
            onClick={() => setReducedMotion((v) => !v)}
            className={`px-2.5 py-1.5 rounded-full border text-[11px] font-bold backdrop-blur-md transition-colors cursor-pointer ${
              reducedMotion
                ? 'bg-amber-400/20 border-amber-300/60 text-amber-200'
                : 'bg-black/45 border-white/20 text-white/80 hover:bg-white/15'
            }`}
          >
            {reducedMotion ? '모션 감소 ON' : '모션 감소'}
          </button>
          <button
            type="button"
            data-no-click-sound="true"
            onClick={handleToggleMute}
            className="p-2 rounded-full bg-black/45 hover:bg-white/15 border border-white/20 text-white backdrop-blur-md cursor-pointer"
            aria-label={muted ? '음소거 해제' : '음소거'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          {phase !== 'press' && (
            <button
              type="button"
              data-no-click-sound="true"
              onClick={handleSkip}
              className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white text-[11px] font-black inline-flex items-center gap-1 backdrop-blur-md cursor-pointer"
            >
              <span>건너뛰기</span>
              <FastForward className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* CENTER STAGE: Press Conference Podium + Official Club Emblem + Appointment Seal */}
      <div className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 text-center min-h-0 py-3">
        {/* Top Kicker */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-[10px] sm:text-[11px] font-black tracking-[0.26em] uppercase text-white/90">
          <Camera className="w-3.5 h-3.5" style={{ color: theme.chromeTintHex }} />
          <span>{teamId === '신생' ? 'EXPANSION CLUB INAUGURATION' : 'OFFICIAL GM APPOINTMENT'}</span>
        </div>

        {/* Center Club Emblem & Glowing Halo */}
        <div
          className={`relative mt-5 sm:mt-6 flex items-center justify-center transition-all duration-1000 ${
            showAppointment ? 'opacity-100 scale-100 translate-y-0' : 'opacity-90 scale-95 translate-y-3'
          }`}
        >
          <div
            aria-hidden="true"
            className="absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full blur-2xl opacity-75"
            style={{
              background: `radial-gradient(circle, rgba(${theme.glowRgb}, 0.72) 0%, rgba(${theme.secondaryGlowRgb}, 0.18) 55%, transparent 78%)`,
            }}
          />
          <div
            className="relative w-28 h-28 sm:w-34 sm:h-34 rounded-3xl bg-white/95 p-4 flex items-center justify-center shadow-[0_22px_60px_rgba(0,0,0,0.72)] border-2"
            style={{ borderColor: `rgba(${theme.glowRgb}, 0.75)` }}
          >
            {currentLogo ? (
              <img
                src={currentLogo}
                alt={clubName}
                onError={() => setLogoIdx((i) => i + 1)}
                className="w-full h-full object-contain"
                draggable={false}
              />
            ) : (
              <span className="text-xl font-black text-slate-900">{info.shortName}</span>
            )}

            {/* Official Appointed Seal Stamp */}
            {showAppointment && (
              <div
                key={`seal-${playNonce}`}
                className={`${
                  reducedMotion ? '' : 'gm-inaug-seal'
                } absolute -bottom-3 -right-7 sm:-right-10 px-2.5 py-1 rounded-lg bg-slate-950/92 border-2 text-[10px] font-black tracking-widest uppercase shadow-xl flex items-center gap-1`}
                style={{
                  borderColor: theme.chromeTintHex,
                  color: theme.chromeTintHex,
                }}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>APPOINTED</span>
              </div>
            )}
          </div>
        </div>

        {/* Sculpted Chrome Typography + GM Nameplate */}
        <div
          className={`mt-6 sm:mt-7 space-y-2 transition-all duration-1000 ${
            showAppointment ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div className="text-xs sm:text-sm font-black tracking-[0.28em] uppercase text-white/75">
            {clubEnglish} · {career.season} SEASON
          </div>
          <h1 className="ks-cine-chrome-text text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight">
            {clubName}
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <span className="text-lg sm:text-2xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
              {gmDisplayName} 공식 취임
            </span>
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-black border"
              style={{
                backgroundColor: `rgba(${theme.glowRgb}, 0.28)`,
                borderColor: `rgba(${theme.glowRgb}, 0.72)`,
              }}
            >
              GENERAL MANAGER
            </span>
          </div>
        </div>

        {/* Live Press Conference Inaugural Quote Strip */}
        <div
          className={`mt-5 w-full max-w-2xl transition-all duration-700 ${
            showPressPanel ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
        >
          <div
            className="rounded-xl bg-slate-950/75 border px-4 py-3 backdrop-blur-md space-y-2.5"
            style={{ borderColor: `rgba(${theme.glowRgb}, 0.42)` }}
          >
            <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-white/95">
              <Mic className="w-4 h-4 shrink-0" style={{ color: theme.chromeTintHex }} />
              <span>&ldquo;{activePledge.quote}&rdquo;</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {INAUGURAL_PLEDGES.map((p) => {
                const active = p.id === selectedPledgeId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPledgeId(p.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-slate-950 border-white'
                        : 'bg-white/5 hover:bg-white/15 text-white/75 border-white/15'
                    }`}
                  >
                    취임 일성 · {p.tag}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM BROADCAST BRIEFING BAR + ENTER GM OFFICE CTA */}
      <div
        className={`relative z-20 w-full max-w-5xl mx-auto px-4 sm:px-8 pb-5 sm:pb-7 space-y-3 transition-all duration-700 ${
          showPressPanel ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5 pointer-events-none'
        }`}
      >
        <div
          className="rounded-2xl bg-slate-950/80 backdrop-blur-xl border overflow-hidden shadow-[0_20px_55px_rgba(0,0,0,0.75)]"
          style={{ borderColor: `rgba(${theme.glowRgb}, 0.45)` }}
        >
          <div
            className="h-[2.5px] w-full"
            style={{
              background: `linear-gradient(90deg, transparent, ${theme.primaryHex}, ${theme.accentHex}, transparent)`,
            }}
          />
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10 text-left">
            <div className="px-4 py-2.5">
              <div className="text-[10px] font-black tracking-[0.18em] uppercase text-white/55 flex items-center gap-1">
                <Sparkles className="w-3 h-3" style={{ color: theme.chromeTintHex }} />
                <span>구단장 취임 목표</span>
              </div>
              <div className="mt-0.5 text-xs font-black text-white truncate" title={clubGoalLabel}>
                {clubGoalLabel}
              </div>
            </div>
            <div className="px-4 py-2.5">
              <div className="text-[10px] font-black tracking-[0.18em] uppercase text-white/55 flex items-center gap-1">
                <Users className="w-3 h-3" style={{ color: theme.chromeTintHex }} />
                <span>현장 사령탑</span>
              </div>
              <div className="mt-0.5 text-xs font-black text-white truncate">감독 {managerName}</div>
            </div>
            <div className="px-4 py-2.5">
              <div className="text-[10px] font-black tracking-[0.18em] uppercase text-white/55 flex items-center gap-1">
                <Award className="w-3 h-3" style={{ color: theme.chromeTintHex }} />
                <span>주장 · 간판 선수</span>
              </div>
              <div className="mt-0.5 text-xs font-black text-white truncate">{captainLabel}</div>
            </div>
            <div className="px-4 py-2.5">
              <div className="text-[10px] font-black tracking-[0.18em] uppercase text-white/55 flex items-center gap-1">
                <MapPin className="w-3 h-3" style={{ color: theme.chromeTintHex }} />
                <span>홈구장 · 구단 이력</span>
              </div>
              <div className="mt-0.5 text-xs font-black text-white truncate">
                {stadiumName} · 통산 V{totalTitles}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
          <button
            type="button"
            onClick={handleReplay}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 backdrop-blur-md cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>취임식 다시 보기</span>
          </button>

          <button
            type="button"
            onClick={handleEnterOffice}
            className="px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-black inline-flex items-center gap-2 shadow-xl border border-white/25 cursor-pointer hover:brightness-110 transition-all"
            style={{
              background: `linear-gradient(135deg, ${theme.primaryHex}, rgba(${theme.glowRgb}, 0.85))`,
            }}
          >
            <span>{clubName} 단장실 공식 업무 시작</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
