import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Camera,
  FastForward,
  MapPin,
  Mic,
  Radio,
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
import { CareerSave } from '../types/kbo';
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

const STUDIO_LAMPS = [14, 32, 50, 68, 86];

const PRESS_FLASH_POINTS = [
  { left: '11%', top: '62%', delay: '0.15s', dur: '2.9s', size: 170 },
  { left: '84%', top: '58%', delay: '0.85s', dur: '3.2s', size: 185 },
  { left: '22%', top: '76%', delay: '1.45s', dur: '2.7s', size: 155 },
  { left: '74%', top: '74%', delay: '0.45s', dur: '3.4s', size: 165 },
  { left: '16%', top: '34%', delay: '1.95s', dur: '3.8s', size: 140 },
  { left: '86%', top: '36%', delay: '1.15s', dur: '3.5s', size: 145 },
];

const BROADCAST_MICS = [
  { angle: -18, ring: '#ef4444', height: 'h-9 sm:h-11', offset: 'translate-y-0.5' },
  { angle: -9, ring: '#3b82f6', height: 'h-10 sm:h-12', offset: '' },
  { angle: 0, ring: 'var(--ks-chrome-tint)', height: 'h-11 sm:h-13', offset: '-translate-y-0.5' },
  { angle: 9, ring: '#f59e0b', height: 'h-10 sm:h-12', offset: '' },
  { angle: 18, ring: '#10b981', height: 'h-9 sm:h-11', offset: 'translate-y-0.5' },
];

/**
 * 새 커리어 시작 시 구단 선택 → 구단 아이덴티티 인트로 직후 재생되는
 * 신임 단장 공식 취임식 & 기자회견장 방송 시네마틱
 * - 실제 KBO 공식 기자회견장 연출:
 *   실내 미디어센터 어쿠스틱 월, 천장 스튜디오 조명 트러스, 구단 공식 로고·KBO 엠블럼 스텝앤리피트 백월,
 *   다중 취재진 카메라 플래시, 앞줄 방송 카메라 실루엣, 기자회견 단상·방송 마이크 어레이·아크릴 명패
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
  const kboEmblemUrl = useMemo(() => resolvePublicAssetUrl('/logos/KBO.png'), []);

  const { managerName, captainLabel, stadiumName, clubGoalLabel, logoUrls } = useMemo(() => {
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

  // 3-Act Inauguration Press Conference Choreography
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
      className="fixed inset-0 z-[85] bg-[#060911] text-white overflow-y-auto overflow-x-hidden select-none flex flex-col justify-between"
      style={{
        ['--ks-chrome-tint' as string]: theme.chromeTintHex,
        ['--ks-chrome-glow' as string]: `rgba(${theme.glowRgb}, 0.5)`,
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`${clubName} ${gmDisplayName} 공식 취임 기자회견`}
    >
      {/* =====================================================================
          LAYER 0: INDOOR PRESS CONFERENCE AUDITORIUM ARCHITECTURE
          - Acoustic conference-hall walls + ceiling lighting truss + lamp cones
          ===================================================================== */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* Deep indoor press auditorium base gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #050810 0%, #0b1120 28%, #090e1a 68%, #04060b 100%)',
          }}
        />

        {/* Left & Right Architectural Vertical Acoustic Wood/Slate Wall Slats */}
        <div
          className="absolute inset-y-0 left-0 w-[14%] sm:w-[16%] opacity-45"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 2px, transparent 2px, transparent 14px)',
            maskImage: 'linear-gradient(90deg, black 30%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(90deg, black 30%, transparent 100%)',
          }}
        />
        <div
          className="absolute inset-y-0 right-0 w-[14%] sm:w-[16%] opacity-45"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 2px, transparent 2px, transparent 14px)',
            maskImage: 'linear-gradient(270deg, black 30%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(270deg, black 30%, transparent 100%)',
          }}
        />

        {/* Overhead Studio Lighting Truss Bar */}
        <div className="absolute top-0 inset-x-0 h-10 bg-gradient-to-b from-black/95 via-slate-950/75 to-transparent border-b border-white/[0.06]">
          <div
            className="absolute top-2.5 inset-x-[6%] h-1.5 rounded-full opacity-55"
            style={{
              backgroundImage:
                'repeating-linear-gradient(60deg, rgba(148,163,184,0.35) 0 4px, transparent 4px 10px)',
              borderTop: '1px solid rgba(148,163,184,0.28)',
              borderBottom: '1px solid rgba(148,163,184,0.2)',
            }}
          />
          {STUDIO_LAMPS.map((leftPct, i) => (
            <div
              key={leftPct}
              className="absolute top-2.5 -translate-x-1/2 flex flex-col items-center"
              style={{ left: `${leftPct}%` }}
            >
              {/* Lamp housing */}
              <div className="w-4 h-2.5 rounded-b-md bg-slate-800 border border-slate-500/40 shadow-md" />
              {/* Glowing studio bulb */}
              <div
                className={`w-2.5 h-1 rounded-full -mt-0.5 ${reducedMotion ? '' : 'gm-press-lamp-glow'}`}
                style={{
                  backgroundColor: i === 2 ? '#fffbeb' : theme.chromeTintHex,
                  boxShadow:
                    i === 2
                      ? '0 0 18px 6px rgba(255, 251, 235, 0.7)'
                      : `0 0 16px 5px rgba(${theme.glowRgb}, 0.65)`,
                }}
              />
              {/* Downward studio light cone */}
              <div
                className="w-28 sm:w-44 h-[58vh] -mt-0.5 blur-xl opacity-35"
                style={{
                  background:
                    i === 2
                      ? 'linear-gradient(180deg, rgba(255,252,240,0.42) 0%, rgba(255,255,255,0.08) 45%, transparent 100%)'
                      : `linear-gradient(180deg, rgba(${theme.glowRgb}, 0.34) 0%, rgba(${theme.glowRgb}, 0.06) 48%, transparent 100%)`,
                  clipPath: 'polygon(42% 0%, 58% 0%, 100% 100%, 0% 100%)',
                }}
              />
            </div>
          ))}
        </div>

        {/* ===================================================================
            LAYER 1: OFFICIAL KBO & CLUB STEP-AND-REPEAT PRESS WALL (공식 백월)
            =================================================================== */}
        <div
          key={`press-wall-${playNonce}`}
          className={`absolute inset-x-[3%] sm:inset-x-[7%] md:inset-x-[10%] top-[8%] bottom-[22%] rounded-2xl overflow-hidden border shadow-[0_30px_90px_rgba(0,0,0,0.85)] ${
            reducedMotion ? '' : 'ks-cine-camera-zoom'
          }`}
          style={{
            borderColor: `rgba(${theme.glowRgb}, 0.34)`,
            background: `linear-gradient(180deg, rgba(${theme.glowRgb}, 0.16) 0%, rgba(12, 18, 34, 0.94) 22%, rgba(9, 14, 26, 0.96) 78%, rgba(${theme.secondaryGlowRgb}, 0.18) 100%)`,
          }}
        >
          {/* Press-Wall Top & Bottom Club LED Trim Bars */}
          <div
            className="absolute top-0 inset-x-0 h-[3px]"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${theme.primaryHex} 22%, ${theme.chromeTintHex} 50%, ${theme.primaryHex} 78%, transparent 100%)`,
            }}
          />
          <div
            className="absolute bottom-0 inset-x-0 h-[2px] opacity-70"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${theme.primaryHex} 30%, ${theme.accentHex} 70%, transparent 100%)`,
            }}
          />

          {/* Subtle vertical fabric panel seams on the press backdrop wall */}
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, transparent 0px, transparent 158px, rgba(255,255,255,0.06) 158px, rgba(255,255,255,0.06) 160px)',
            }}
          />

          {/* Top Press-Wall Official Header Banner */}
          <div className="relative z-10 px-4 pt-3 pb-2 border-b border-white/[0.08] bg-black/25 flex items-center justify-between text-[9px] sm:text-[10px] font-black tracking-[0.26em] uppercase text-white/45">
            <span className="truncate">{career.season} KBO LEAGUE OFFICIAL PRESS HALL</span>
            <span className="hidden sm:inline truncate">{clubEnglish}</span>
            <span className="truncate">{stadiumName}</span>
          </div>

          {/* Authentic Step-and-Repeat Repeating Logo Wall Grid */}
          <div className="absolute inset-x-0 top-9 bottom-0 px-3 py-3 flex flex-col justify-around overflow-hidden opacity-[0.17] sm:opacity-[0.2]">
            {[0, 1, 2, 3].map((rowIdx) => (
              <div
                key={rowIdx}
                className={`flex items-center justify-around gap-5 sm:gap-8 ${
                  rowIdx % 2 === 1 ? 'translate-x-6 sm:translate-x-10' : '-translate-x-4 sm:-translate-x-6'
                }`}
              >
                {[0, 1, 2, 3, 4, 5].map((colIdx) => {
                  const isClubCell = (rowIdx + colIdx) % 2 === 0;
                  return (
                    <div
                      key={colIdx}
                      className="flex items-center gap-2 shrink-0 grayscale-[18%] contrast-110"
                    >
                      {isClubCell && currentLogo ? (
                        <>
                          <img
                            src={currentLogo}
                            alt=""
                            className="w-7 h-7 sm:w-9 sm:h-9 object-contain opacity-90"
                            draggable={false}
                          />
                          <div className="hidden sm:block text-left leading-none">
                            <div className="text-[10px] font-black tracking-[0.16em] text-white/90">
                              {info.shortName}
                            </div>
                            <div className="text-[7px] font-bold tracking-[0.2em] text-white/60 mt-0.5">
                              BASEBALL CLUB
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <img
                            src={kboEmblemUrl}
                            alt=""
                            className="w-6 h-6 sm:w-8 sm:h-8 object-contain opacity-85"
                            draggable={false}
                          />
                          <div className="hidden sm:block text-left leading-none">
                            <div className="text-[10px] font-black tracking-[0.18em] text-white/90">
                              KBO {career.season}
                            </div>
                            <div className="text-[7px] font-bold tracking-[0.18em] text-white/60 mt-0.5">
                              PRESS CONFERENCE
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Center Spotlight Pool Illuminating the Backdrop Wall */}
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 56% 52% at 50% 42%, rgba(${theme.glowRgb}, 0.24) 0%, rgba(255,255,255,0.04) 36%, rgba(4, 7, 15, 0.72) 86%)`,
            }}
          />
        </div>

        {/* ===================================================================
            LAYER 2: VOLUMETRIC SPOTLIGHT BEAMS & MULTI-POINT CAMERA FLASHES
            =================================================================== */}
        <div
          className={`absolute -top-[16%] left-[12%] w-[36vw] max-w-[480px] h-[112vh] origin-top blur-2xl ${
            reducedMotion ? 'opacity-25 -rotate-12' : 'ks-cine-beam-left opacity-80'
          }`}
          style={{
            background: `linear-gradient(180deg, rgba(${theme.glowRgb}, 0.36) 0%, rgba(${theme.glowRgb}, 0.08) 52%, transparent 100%)`,
            clipPath: 'polygon(38% 0%, 62% 0%, 100% 100%, 0% 100%)',
          }}
        />
        <div
          className={`absolute -top-[16%] right-[12%] w-[36vw] max-w-[480px] h-[112vh] origin-top blur-2xl ${
            reducedMotion ? 'opacity-20 rotate-12' : 'ks-cine-beam-right opacity-80'
          }`}
          style={{
            background: `linear-gradient(180deg, rgba(${theme.secondaryGlowRgb}, 0.32) 0%, rgba(${theme.secondaryGlowRgb}, 0.06) 52%, transparent 100%)`,
            clipPath: 'polygon(38% 0%, 62% 0%, 100% 100%, 0% 100%)',
          }}
        />

        {/* Scattered Press Photographer Camera Shutter Flashes */}
        {!reducedMotion &&
          PRESS_FLASH_POINTS.map((fp, idx) => (
            <div
              key={idx}
              className="gm-camera-pop absolute rounded-full"
              style={{
                left: fp.left,
                top: fp.top,
                width: fp.size,
                height: fp.size,
                marginLeft: -fp.size / 2,
                marginTop: -fp.size / 2,
                ['--flash-delay' as string]: fp.delay,
                ['--flash-dur' as string]: phase === 'press' ? '6.2s' : fp.dur,
                background:
                  'radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(226,232,240,0.45) 18%, rgba(255,255,255,0.08) 45%, transparent 72%)',
              }}
            />
          ))}

        {/* Foreground Blurred Journalist & TV Camera Bokeh Silhouettes (Bottom Left & Right) */}
        <div className="absolute bottom-0 inset-x-0 h-28 sm:h-36 overflow-hidden opacity-70">
          {/* Left TV broadcast camera silhouette + tally light */}
          <div className="hidden sm:block absolute bottom-0 left-[2%] w-36 h-24">
            <div className="absolute bottom-7 left-6 w-20 h-11 rounded-md bg-slate-950/95 border border-white/[0.06] blur-[1px]" />
            <div className="absolute bottom-8 left-24 w-10 h-8 rounded-r-lg bg-slate-950/95 border border-white/[0.05] blur-[1px]" />
            <div className="absolute bottom-14 left-24 w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_10px_#f43f5e]" />
            <div className="absolute bottom-0 left-12 w-2 h-9 bg-slate-950/95 -rotate-12" />
            <div className="absolute bottom-0 left-18 w-2 h-9 bg-slate-950/95 rotate-12" />
          </div>
          {/* Right photographer telephoto lens & press silhouette */}
          <div className="hidden sm:block absolute bottom-0 right-[2%] w-40 h-24">
            <div className="absolute bottom-7 right-7 w-18 h-10 rounded-md bg-slate-950/95 border border-white/[0.06] blur-[1px]" />
            <div className="absolute bottom-8 right-24 w-12 h-7 rounded-l-lg bg-slate-950/95 border border-white/[0.05] blur-[1px]" />
            <div className="absolute bottom-10 right-34 w-1.5 h-3 rounded-full bg-sky-300/60 blur-[1px]" />
            <div className="absolute bottom-0 right-14 w-2 h-9 bg-slate-950/95 rotate-12" />
            <div className="absolute bottom-0 right-20 w-2 h-9 bg-slate-950/95 -rotate-12" />
          </div>
          {/* Soft dark press-room foreground floor depth gradient */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(3, 5, 11, 0.72) 58%, rgba(2, 4, 9, 0.96) 100%)',
            }}
          />
        </div>
      </div>

      {/* Film Grain & Subtle Broadcast Vignette */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-10 ks-cine-film-grain" />
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-10"
        style={{
          background:
            'radial-gradient(ellipse 84% 78% at 50% 46%, transparent 48%, rgba(2, 4, 10, 0.74) 100%)',
        }}
      />

      {/* TOP BROADCAST ON-AIR BUG & UTILITY CONTROLS */}
      <div className="relative z-20 w-full px-3.5 sm:px-8 pt-3.5 sm:pt-5 flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/65 border border-white/15 backdrop-blur-md text-[11px] font-black tracking-wider text-white/95 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shadow-[0_0_10px_#f43f5e]" />
            <span>ON AIR · {career.season} 단장 취임 기자회견</span>
          </div>
          <div className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/50 border border-white/10 backdrop-blur-md text-[10px] font-mono-stats font-bold tracking-wider text-white/70">
            <Radio className="w-3 h-3 text-emerald-400" />
            <span>CAM 01 · {stadiumName} 기자회견장</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-no-click-sound="true"
            onClick={() => setReducedMotion((v) => !v)}
            className={`px-2.5 py-1.5 rounded-full border text-[11px] font-bold backdrop-blur-md transition-colors cursor-pointer ${
              reducedMotion
                ? 'bg-amber-400/20 border-amber-300/60 text-amber-200'
                : 'bg-black/55 border-white/20 text-white/80 hover:bg-white/15'
            }`}
          >
            {reducedMotion ? '모션 감소 ON' : '모션 감소'}
          </button>
          <button
            type="button"
            data-no-click-sound="true"
            onClick={handleToggleMute}
            className="p-2 rounded-full bg-black/55 hover:bg-white/15 border border-white/20 text-white backdrop-blur-md cursor-pointer"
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

      {/* CENTER STAGE: PRESS WALL CENTERPIECE + PODIUM + BROADCAST MICROPHONES */}
      <div className="relative z-20 flex-1 flex flex-col items-center justify-center px-3.5 sm:px-6 text-center min-h-0 py-2 sm:py-3">
        {/* Top Press Conference Kicker */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/55 border border-white/20 backdrop-blur-md text-[10px] sm:text-[11px] font-black tracking-[0.24em] uppercase text-white/90">
          <Camera className="w-3.5 h-3.5" style={{ color: theme.chromeTintHex }} />
          <span>{teamId === '신생' ? 'EXPANSION CLUB PRESS CONFERENCE' : 'OFFICIAL GM PRESS CONFERENCE'}</span>
        </div>

        {/* Center Club Emblem Mounted on the Press Wall + Appointed Seal */}
        <div
          className={`relative mt-3.5 sm:mt-4 flex items-center justify-center transition-all duration-1000 ${
            showAppointment ? 'opacity-100 scale-100 translate-y-0' : 'opacity-90 scale-95 translate-y-3'
          }`}
        >
          <div
            aria-hidden="true"
            className="absolute w-36 h-36 sm:w-44 sm:h-44 rounded-full blur-2xl opacity-70"
            style={{
              background: `radial-gradient(circle, rgba(${theme.glowRgb}, 0.68) 0%, rgba(${theme.secondaryGlowRgb}, 0.16) 55%, transparent 78%)`,
            }}
          />
          <div
            className="relative w-22 h-22 sm:w-28 sm:h-28 rounded-2xl sm:rounded-3xl bg-white/96 p-3 sm:p-3.5 flex items-center justify-center shadow-[0_18px_50px_rgba(0,0,0,0.75)] border-2"
            style={{ borderColor: `rgba(${theme.glowRgb}, 0.8)` }}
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
              <span className="text-lg font-black text-slate-900">{info.shortName}</span>
            )}

            {/* Official Appointed Seal Stamp */}
            {showAppointment && (
              <div
                key={`seal-${playNonce}`}
                className={`${
                  reducedMotion ? '' : 'gm-inaug-seal'
                } absolute -bottom-2.5 -right-6 sm:-right-9 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-slate-950/95 border-2 text-[9px] sm:text-[10px] font-black tracking-widest uppercase shadow-xl flex items-center gap-1`}
                style={{
                  borderColor: theme.chromeTintHex,
                  color: theme.chromeTintHex,
                }}
              >
                <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>APPOINTED</span>
              </div>
            )}
          </div>
        </div>

        {/* Sculpted Chrome Club Title + GM Inauguration Headline */}
        <div
          className={`mt-3.5 sm:mt-4 space-y-1 transition-all duration-1000 ${
            showAppointment ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div className="text-[10px] sm:text-xs font-black tracking-[0.26em] uppercase text-white/70">
            {clubEnglish} · {career.season} SEASON
          </div>
          <h1 className="ks-cine-chrome-text text-2xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
            {clubName}
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
            <span className="text-base sm:text-xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              {gmDisplayName} 공식 취임 기자회견
            </span>
          </div>
        </div>

        {/* ===================================================================
            PRESS CONFERENCE PODIUM DESK + BROADCAST MICROPHONES + NAMEPLATE
            =================================================================== */}
        <div
          className={`mt-4 sm:mt-5 w-full max-w-2xl transition-all duration-700 ${
            showAppointment ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
          }`}
        >
          {/* Broadcast TV Microphone Cluster Rising Above the Press Table */}
          <div aria-hidden="true" className="relative flex items-end justify-center gap-3.5 sm:gap-5 -mb-1.5 z-10">
            {BROADCAST_MICS.map((mic, idx) => (
              <div
                key={idx}
                className={`flex flex-col items-center origin-bottom ${mic.offset}`}
                style={{ transform: `rotate(${mic.angle}deg)` }}
              >
                {/* Acoustic foam mic windscreen */}
                <div className="w-3 sm:w-3.5 h-5 sm:h-6 rounded-t-full rounded-b-sm bg-gradient-to-b from-slate-700 via-slate-900 to-black border border-white/15 shadow-[0_2px_8px_rgba(0,0,0,0.9)]" />
                {/* Broadcast TV station color collar ring */}
                <div
                  className="w-2.5 sm:w-3 h-1.5 rounded-[1px]"
                  style={{
                    backgroundColor: mic.ring,
                    boxShadow: `0 0 8px ${mic.ring}`,
                  }}
                />
                {/* Metallic gooseneck stem */}
                <div className={`w-[2.5px] ${mic.height} bg-gradient-to-b from-slate-300 via-slate-500 to-slate-800`} />
                {/* Desk mic mount base */}
                <div className="w-4 h-1 rounded-t-full bg-slate-700 border-t border-white/25" />
              </div>
            ))}
          </div>

          {/* Sleek Press Conference Table Surface + Acrylic Nameplate + Quote Box */}
          <div
            className="relative rounded-2xl bg-gradient-to-b from-slate-900/95 via-slate-950/95 to-black/95 border shadow-[0_22px_60px_rgba(0,0,0,0.85)] overflow-hidden"
            style={{ borderColor: `rgba(${theme.glowRgb}, 0.5)` }}
          >
            {/* Reflective glass podium desk top edge */}
            <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-white/35 to-transparent" />

            {/* Acrylic Table Nameplate Bar */}
            <div
              className="px-3.5 py-2 border-b border-white/10 flex flex-wrap items-center justify-between gap-2"
              style={{
                background: `linear-gradient(90deg, rgba(${theme.glowRgb}, 0.28) 0%, rgba(15, 23, 42, 0.9) 50%, rgba(${theme.secondaryGlowRgb}, 0.24) 100%)`,
              }}
            >
              <div className="flex items-center gap-2 text-[11px] font-black tracking-wider text-white">
                <span
                  className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-black/45 border"
                  style={{ borderColor: `rgba(${theme.glowRgb}, 0.7)`, color: theme.chromeTintHex }}
                >
                  GM NAMEPLATE
                </span>
                <span>{gmDisplayName}</span>
              </div>
              <span className="text-[10px] font-mono-stats font-bold tracking-[0.16em] uppercase text-white/70">
                {clubName} · GENERAL MANAGER
              </span>
            </div>

            {/* Live Inaugural Press Statement & Selectable Pledges */}
            <div
              className={`px-4 py-3 space-y-2.5 transition-opacity duration-500 ${
                showPressPanel ? 'opacity-100' : 'opacity-65'
              }`}
            >
              <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-white/95 leading-relaxed">
                <Mic className="w-4 h-4 shrink-0" style={{ color: theme.chromeTintHex }} />
                <span>&ldquo;{activePledge.quote}&rdquo;</span>
              </div>
              {showPressPanel && (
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
                            ? 'bg-white text-slate-950 border-white shadow-sm'
                            : 'bg-white/5 hover:bg-white/15 text-white/75 border-white/15'
                        }`}
                      >
                        취임 일성 · {p.tag}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM BROADCAST PRESS LOWER-THIRD + ENTER GM OFFICE CTA */}
      <div
        className={`relative z-20 w-full max-w-5xl mx-auto px-3.5 sm:px-8 pb-4 sm:pb-6 space-y-2.5 transition-all duration-700 mobile-safe-bottom ${
          showPressPanel ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5 pointer-events-none'
        }`}
      >
        <div
          className="rounded-2xl bg-slate-950/88 backdrop-blur-xl border overflow-hidden shadow-[0_20px_55px_rgba(0,0,0,0.8)]"
          style={{ borderColor: `rgba(${theme.glowRgb}, 0.45)` }}
        >
          <div
            className="h-[2.5px] w-full"
            style={{
              background: `linear-gradient(90deg, transparent, ${theme.primaryHex}, ${theme.accentHex}, transparent)`,
            }}
          />
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10 text-left">
            <div className="px-3.5 py-2">
              <div className="text-[10px] font-black tracking-[0.16em] uppercase text-white/55 flex items-center gap-1">
                <Sparkles className="w-3 h-3" style={{ color: theme.chromeTintHex }} />
                <span>구단장 취임 목표</span>
              </div>
              <div className="mt-0.5 text-xs font-black text-white truncate" title={clubGoalLabel}>
                {clubGoalLabel}
              </div>
            </div>
            <div className="px-3.5 py-2">
              <div className="text-[10px] font-black tracking-[0.16em] uppercase text-white/55 flex items-center gap-1">
                <Users className="w-3 h-3" style={{ color: theme.chromeTintHex }} />
                <span>현장 사령탑</span>
              </div>
              <div className="mt-0.5 text-xs font-black text-white truncate">감독 {managerName}</div>
            </div>
            <div className="px-3.5 py-2">
              <div className="text-[10px] font-black tracking-[0.16em] uppercase text-white/55 flex items-center gap-1">
                <Award className="w-3 h-3" style={{ color: theme.chromeTintHex }} />
                <span>주장 · 간판 선수</span>
              </div>
              <div className="mt-0.5 text-xs font-black text-white truncate">{captainLabel}</div>
            </div>
            <div className="px-3.5 py-2">
              <div className="text-[10px] font-black tracking-[0.16em] uppercase text-white/55 flex items-center gap-1">
                <MapPin className="w-3 h-3" style={{ color: theme.chromeTintHex }} />
                <span>기자회견장 · 구단 이력</span>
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
            <span>기자회견 다시 보기</span>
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
