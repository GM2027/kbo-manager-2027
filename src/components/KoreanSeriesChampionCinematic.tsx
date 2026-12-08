import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Crown,
  Download,
  FastForward,
  Home,
  Newspaper,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { audioManager } from '../audio/audioManager';
import {
  ChampionshipCinematicData,
  renderChampionshipPosterDataUrl,
} from '../engine/championshipCinematicEngine';

interface KoreanSeriesChampionCinematicProps {
  data: ChampionshipCinematicData;
  awardsPending?: boolean;
  onViewNews: () => void;
  onReturnToOffice: () => void;
  onEnterAwards?: () => void;
}

type CinematicPhase = 'intro' | 'trophy' | 'climax' | 'final';

interface ConfettiRibbon {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  angle: number;
  spin: number;
  swayPhase: number;
  color: string;
  alpha: number;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

/**
 * KBO GM 2027 한국시리즈 우승 프리미엄 스포츠 방송 시네마틱
 * - 실제 KBO 공식 우승 트로피 PNG(/logos/kbo_korean_series_trophy.png) 원형 그대로 사용 (변색·대체 금지)
 * - 구단별 공식 팀 컬러 볼류메트릭 조명 + 홈구장 배경 + 바닥 반사 + 트로피 알파 마스크 금속 반사광 + 렌즈 플레어 + 패럴랙스 + 필름 그레인
 * - 경량 Canvas 2D 폭죽·색종이(파티클 상한, 모바일 자동 최적화, 종료 시 리소스 완전 해제)
 * - 7종 특별 우승 연출, 모션 감소/음소거, 건너뛰기, 다시 재생, 1920x1080 우승 포스터 저장 지원
 */
export const KoreanSeriesChampionCinematic: React.FC<KoreanSeriesChampionCinematicProps> = ({
  data,
  awardsPending = false,
  onViewNews,
  onReturnToOffice,
  onEnterAwards,
}) => {
  const [assetsReady, setAssetsReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [muted, setMuted] = useState<boolean>(() => !audioManager.getSettings().masterEnabled);
  const [phase, setPhase] = useState<CinematicPhase>(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ? 'final'
      : 'intro'
  );
  const [playNonce, setPlayNonce] = useState(0);
  const [logoUrlIdx, setLogoUrlIdx] = useState(0);
  const [posterState, setPosterState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<CinematicPhase>(phase);
  phaseRef.current = phase;

  // Audio settings sync
  useEffect(() => {
    return audioManager.subscribe((s) => setMuted(!s.masterEnabled));
  }, []);

  // Preload real trophy PNG, home stadium WebP, and club logo before cinema playback
  useEffect(() => {
    let active = true;
    setLogoUrlIdx(0);
    const urls = [data.trophyImageUrl, data.stadiumImageUrl, data.clubLogoUrls[0]].filter(Boolean);
    const preloadOne = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = src;
      });
    const fallbackTimer = window.setTimeout(() => {
      if (active) setAssetsReady(true);
    }, 950);
    Promise.all(urls.map(preloadOne)).then(() => {
      window.clearTimeout(fallbackTimer);
      if (active) setAssetsReady(true);
    });
    return () => {
      active = false;
      window.clearTimeout(fallbackTimer);
    };
  }, [data.trophyImageUrl, data.stadiumImageUrl, data.clubLogoUrls]);

  // 4-Act Broadcast Choreography + Synchronized Original Fanfare
  useEffect(() => {
    if (!assetsReady) return;
    if (reducedMotion) {
      setPhase('final');
      return;
    }

    setPhase('intro');
    audioManager.play('korean_series_champion');

    const t1 = window.setTimeout(() => setPhase('trophy'), 1350);
    const t2 = window.setTimeout(() => setPhase('climax'), 3750);
    const t3 = window.setTimeout(() => setPhase('final'), 6100);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      audioManager.stopEvent('korean_series_champion');
    };
  }, [assetsReady, playNonce, reducedMotion]);

  // Multi-layer subtle pointer parallax (desktop only, zero overhead in reducedMotion)
  useEffect(() => {
    if (reducedMotion) {
      setParallax({ x: 0, y: 0 });
      return;
    }
    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      targetX = Math.max(-1, Math.min(1, nx));
      targetY = Math.max(-1, Math.min(1, ny));
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          setParallax({ x: targetX, y: targetY });
        });
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  // Lightweight GPU-friendly Canvas 2D Stadium Fireworks + Club-Color Confetti (Strict particle caps + full cleanup)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !assetsReady || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = canvas.parentElement?.clientWidth || window.innerWidth;
    let height = canvas.parentElement?.clientHeight || window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent?.clientWidth || window.innerWidth;
      height = parent?.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && canvas.parentElement
        ? new ResizeObserver(resize)
        : null;
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const isMobile = width < 768;
    const MAX_CONFETTI = isMobile ? 44 : 88;
    const MAX_SPARKS = isMobile ? 90 : 180;
    const confetti: ConfettiRibbon[] = [];
    const sparks: FireworkSpark[] = [];

    const spawnConfetti = (initialSpread: boolean) => {
      const palette = data.theme.confettiColors;
      confetti.push({
        x: Math.random() * width,
        y: initialSpread ? Math.random() * height * 0.85 : -16 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 0.75,
        vy: 0.75 + Math.random() * 1.45,
        w: 6 + Math.random() * 6,
        h: 3 + Math.random() * 4,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.11,
        swayPhase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 0.65 + Math.random() * 0.35,
      });
    };

    const launchFireworkBurst = (cx: number, cy: number) => {
      const count = isMobile ? 22 : 34;
      const palette = data.theme.fireworkColors;
      const baseColor = palette[Math.floor(Math.random() * palette.length)];
      for (let i = 0; i < count; i++) {
        if (sparks.length >= MAX_SPARKS) break;
        const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.6 + Math.random() * 3.8;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed - 0.5,
          life: 0,
          maxLife: 42 + Math.random() * 28,
          color: i % 3 === 0 ? '#FFFFFF' : baseColor,
          size: 1.5 + Math.random() * 2.0,
        });
      }
    };

    for (let i = 0; i < Math.floor(MAX_CONFETTI * 0.45); i++) {
      spawnConfetti(true);
    }

    const startTime = performance.now();
    let lastBurstAt = 0;
    const burstScheduleMs = [1450, 2300, 3450, 4150, 4850, 5550];
    let burstIdx = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const curPhase = phaseRef.current;
      ctx.clearRect(0, 0, width, height);

      // Scheduled fireworks during intro/trophy/climax + gentle occasional burst during first 10s of final
      if (burstIdx < burstScheduleMs.length && elapsed >= burstScheduleMs[burstIdx]) {
        const bx = width * (0.16 + ((burstIdx * 29) % 68) / 100);
        const by = height * (0.14 + ((burstIdx * 17) % 24) / 100);
        launchFireworkBurst(bx, by);
        burstIdx += 1;
        lastBurstAt = elapsed;
      } else if (curPhase === 'final' && elapsed < 14000 && elapsed - lastBurstAt > 2800) {
        launchFireworkBurst(width * (0.18 + Math.random() * 0.64), height * (0.12 + Math.random() * 0.22));
        lastBurstAt = elapsed;
      }

      // Top up confetti during climax & final
      const targetConfetti = curPhase === 'intro' ? Math.floor(MAX_CONFETTI * 0.3) : MAX_CONFETTI;
      if (confetti.length < targetConfetti && Math.random() < 0.45) {
        spawnConfetti(false);
      }

      // Update & draw fireworks sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.972;
        s.vy = s.vy * 0.972 + 0.042;
        const t = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = t * 0.92;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.55 + t * 0.55), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Update & draw club-color confetti ribbons (slow-motion graceful drift)
      const slowScale = curPhase === 'trophy' ? 0.62 : 0.85;
      for (let i = 0; i < confetti.length; i++) {
        const c = confetti[i];
        c.swayPhase += 0.035;
        c.x += (c.vx + Math.sin(c.swayPhase) * 0.55) * slowScale;
        c.y += c.vy * slowScale;
        c.angle += c.spin * slowScale;
        if (c.y > height + 24) {
          c.y = -18;
          c.x = Math.random() * width;
        }
        if (c.x < -20) c.x = width + 18;
        if (c.x > width + 20) c.x = -18;

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.angle);
        ctx.globalAlpha = c.alpha * (curPhase === 'intro' ? 0.5 : 0.9);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h * (0.45 + Math.abs(Math.cos(c.swayPhase)) * 0.55));
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      resizeObserver?.disconnect();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [assetsReady, data.theme.confettiColors, data.theme.fireworkColors, playNonce, reducedMotion]);

  const handleToggleMute = useCallback(() => {
    const nextSettings = audioManager.toggleMasterMute();
    const nextMuted = !nextSettings.masterEnabled;
    setMuted(nextMuted);
    if (nextMuted) {
      audioManager.stopEvent('korean_series_champion');
    }
  }, []);

  const handleSkipToFinal = useCallback(() => {
    audioManager.stopEvent('korean_series_champion');
    setPhase('final');
  }, []);

  const handleReplay = useCallback(() => {
    audioManager.stopEvent('korean_series_champion');
    setReducedMotion(false);
    setPhase('intro');
    setPlayNonce((n) => n + 1);
  }, []);

  const handleDownloadPoster = useCallback(async () => {
    if (posterState === 'saving') return;
    setPosterState('saving');
    try {
      const dataUrl = await renderChampionshipPosterDataUrl(data);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${data.season}_KBO_CHAMPIONS_${data.championShortName}_V${data.totalTitles}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setPosterState('saved');
      window.setTimeout(() => setPosterState('idle'), 2600);
    } catch {
      setPosterState('idle');
    }
  }, [data, posterState]);

  const showTrophy = phase === 'trophy' || phase === 'climax' || phase === 'final';
  const showChampionsTitle = phase === 'climax' || phase === 'final';
  const showFinalControls = phase === 'final';
  const isDynastyGold =
    data.primarySpecial === 'DYNASTY_4PLUS' ||
    data.primarySpecial === 'THREE_PEAT' ||
    data.primarySpecial === 'EXPANSION_FIRST' ||
    data.primarySpecial === 'FRANCHISE_FIRST';

  const currentLogoUrl = data.clubLogoUrls[logoUrlIdx];

  return (
    <div
      className="fixed inset-0 z-[95] bg-[#04060c] text-white overflow-hidden select-none flex flex-col justify-between"
      style={{
        ['--ks-chrome-tint' as string]: isDynastyGold ? '#FDE047' : data.theme.chromeTintHex,
        ['--ks-chrome-glow' as string]: `rgba(${data.theme.glowRgb}, 0.52)`,
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`${data.season} KBO 한국시리즈 ${data.championTeamName} 우승 시네마틱`}
    >
      {/* LAYER 0: Home Stadium Cinematic Camera Background (Parallax Depth 0) */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        style={{
          transform: reducedMotion
            ? undefined
            : `translate3d(${parallax.x * -14}px, ${parallax.y * -10}px, 0)`,
          transition: 'transform 180ms ease-out',
        }}
      >
        <div
          key={`cam-${playNonce}`}
          className={`absolute inset-[-4%] ${reducedMotion ? '' : 'ks-cine-camera-zoom'}`}
        >
          <img
            src={data.stadiumImageUrl}
            alt={data.stadiumName}
            className="w-full h-full object-cover object-center opacity-45 brightness-75 saturate-110"
            draggable={false}
          />
        </div>
        {/* Deep Broadcast Night Grading + Club Color Atmosphere */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 75% 58% at 50% 38%, rgba(${data.theme.glowRgb}, 0.42) 0%, rgba(${data.theme.secondaryGlowRgb}, 0.16) 40%, rgba(5, 8, 16, 0.90) 76%, #03050a 100%)`,
          }}
        />
      </div>

      {/* LAYER 1: Volumetric Sweeping Spotlights + Anamorphic Lens Flare (Parallax Depth 1) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden"
        style={{
          transform: reducedMotion
            ? undefined
            : `translate3d(${parallax.x * -22}px, ${parallax.y * -14}px, 0)`,
          transition: 'transform 180ms ease-out',
        }}
      >
        {/* Left Club Volumetric Beam */}
        <div
          className={`absolute -top-[20%] left-[8%] w-[44vw] max-w-[620px] h-[125vh] origin-top blur-2xl ${
            reducedMotion ? 'opacity-40 -rotate-18' : 'ks-cine-beam-left'
          }`}
          style={{
            background: `linear-gradient(180deg, rgba(${data.theme.glowRgb}, 0.54) 0%, rgba(${data.theme.glowRgb}, 0.14) 55%, transparent 100%)`,
            clipPath: 'polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%)',
          }}
        />
        {/* Right Secondary Volumetric Beam */}
        <div
          className={`absolute -top-[20%] right-[8%] w-[44vw] max-w-[620px] h-[125vh] origin-top blur-2xl ${
            reducedMotion ? 'opacity-35 rotate-18' : 'ks-cine-beam-right'
          }`}
          style={{
            background: `linear-gradient(180deg, rgba(${data.theme.secondaryGlowRgb}, 0.48) 0%, rgba(${data.theme.secondaryGlowRgb}, 0.12) 55%, transparent 100%)`,
            clipPath: 'polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%)',
          }}
        />
        {/* Royal Gold Dynasty Halo for Special First/Dynasty Milestones */}
        {isDynastyGold && (
          <div
            className={`absolute top-[16%] left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full blur-3xl ${
              reducedMotion ? 'opacity-45' : 'ks-cine-crown-pulse'
            }`}
            style={{
              background: 'radial-gradient(circle, rgba(250,204,21,0.34) 0%, rgba(251,191,36,0.08) 52%, transparent 74%)',
            }}
          />
        )}
        {/* Anamorphic Horizontal Stadium Floodlight Lens Flare */}
        {showTrophy && (
          <div
            key={`flare-${playNonce}`}
            className={`absolute top-[29%] left-1/2 -translate-x-1/2 w-[88vw] max-w-[1160px] h-[3px] ${
              reducedMotion ? 'opacity-55' : 'ks-cine-lens-flare'
            }`}
            style={{
              background: `linear-gradient(90deg, transparent 0%, rgba(${data.theme.glowRgb}, 0.55) 28%, rgba(255,255,255,0.98) 50%, rgba(${data.theme.secondaryGlowRgb}, 0.55) 72%, transparent 100%)`,
              boxShadow: `0 0 28px 6px rgba(${data.theme.glowRgb}, 0.45), 0 0 12px 2px rgba(255,255,255,0.75)`,
            }}
          />
        )}
      </div>

      {/* Reflective Glossy Ceremonial Stage Floor */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[40vh] pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,10,20,0.0) 0%, rgba(5,8,16,0.78) 28%, rgba(3,5,10,0.96) 100%)',
        }}
      >
        <div
          className="w-full h-[1.5px] opacity-80"
          style={{
            background: `linear-gradient(90deg, transparent 6%, rgba(${data.theme.glowRgb}, 0.85) 50%, transparent 94%)`,
          }}
        />
      </div>

      {/* Lightweight Canvas 2D Fireworks & Club Confetti Layer */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-10"
      />

      {/* Film Grain & Cinema Vignette Overlay */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-20 ks-cine-film-grain" />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-20"
        style={{
          background:
            'radial-gradient(ellipse 80% 74% at 50% 48%, transparent 48%, rgba(2, 4, 10, 0.78) 100%)',
        }}
      />

      {/* Top Broadcast Controls + Top Header Slate */}
      <div className="relative z-30 w-full px-4 sm:px-8 pt-4 sm:pt-6 flex items-start justify-between gap-3">
        {/* Left subtle broadcast network tag */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/45 border border-white/15 backdrop-blur-md text-[11px] font-bold tracking-widest text-white/85">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: data.theme.primaryHex, boxShadow: `0 0 10px ${data.theme.primaryHex}` }}
          />
          <span>KBO BROADCAST · {data.stadiumName}</span>
        </div>

        {/* Center Top Title: Season & KOREAN SERIES + Milestone Badges */}
        <div
          className={`flex-1 flex flex-col items-center text-center transition-all duration-1000 ${
            assetsReady ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
          }`}
        >
          <div className="inline-flex items-center gap-2.5 text-[11px] sm:text-xs font-black tracking-[0.34em] uppercase text-white/85">
            <span>{data.season}</span>
            <span className="w-1 h-1 rounded-full bg-amber-300" />
            <span>KOREAN SERIES</span>
          </div>

          <div
            className="mt-1.5 text-xs sm:text-sm font-black tracking-[0.22em] uppercase"
            style={{ color: isDynastyGold ? '#FDE047' : data.theme.chromeTintHex }}
          >
            {data.kickerEn}
          </div>

          {data.specialBadges.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
              {data.specialBadges.map((b) => (
                <span
                  key={b.type}
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-black tracking-wide border backdrop-blur-md ${
                    b.goldTier
                      ? 'bg-amber-400/20 border-amber-300/60 text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.28)]'
                      : 'bg-white/10 border-white/25 text-white/95'
                  }`}
                >
                  {b.goldTier ? <Crown className="w-3 h-3 text-amber-300" /> : <Sparkles className="w-3 h-3" />}
                  <span>{b.koLabel}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Top-Right Utility Controls (Reduced Motion / Mute / Skip) */}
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
            title="애니메이션 모션 감소 전환"
          >
            {reducedMotion ? '모션 감소 ON' : '모션 감소'}
          </button>
          <button
            type="button"
            data-no-click-sound="true"
            onClick={handleToggleMute}
            className="p-2 rounded-full bg-black/45 hover:bg-white/15 border border-white/20 text-white backdrop-blur-md cursor-pointer"
            title={muted ? '음소거 해제' : '음소거'}
            aria-label={muted ? '음소거 해제' : '음소거'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          {phase !== 'final' && (
            <button
              type="button"
              data-no-click-sound="true"
              onClick={handleSkipToFinal}
              className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white text-[11px] font-black inline-flex items-center gap-1 backdrop-blur-md cursor-pointer"
            >
              <span>건너뛰기</span>
              <FastForward className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* CENTER HERO STAGE: Real KBO Korean Series Trophy + Floor Reflection + Chrome CHAMPIONS */}
      <div className="relative z-30 flex-1 flex flex-col items-center justify-center px-4 py-2 min-h-0">
        {/* LAYER 2: Real Trophy & Specular Glint + Floor Reflection (Parallax Depth 2) */}
        <div
          className={`relative flex flex-col items-center justify-center transition-all duration-[1400ms] ease-out ${
            showTrophy
              ? 'opacity-100 scale-100 translate-y-0'
              : 'opacity-0 scale-90 translate-y-8'
          }`}
          style={{
            transform:
              reducedMotion || !showTrophy
                ? undefined
                : `translate3d(${parallax.x * -8}px, ${parallax.y * -6}px, 0)`,
          }}
        >
          {/* Ambient Pedestal Light Ring beneath Trophy */}
          <div
            aria-hidden="true"
            className="absolute -bottom-5 left-1/2 -translate-x-1/2 w-56 sm:w-72 h-10 rounded-full blur-xl opacity-80"
            style={{
              background: `radial-gradient(ellipse at center, rgba(${data.theme.glowRgb}, 0.85) 0%, rgba(255,255,255,0.22) 38%, transparent 74%)`,
            }}
          />

          {/* Real KBO Korean Series Trophy PNG (100% Untinted Original Metallic Asset) */}
          <div className="relative w-36 h-52 sm:w-48 sm:h-68 md:w-56 md:h-76 flex items-center justify-center">
            <img
              src={data.trophyImageUrl}
              alt={`${data.season} KBO 한국시리즈 공식 우승 트로피`}
              className="relative z-10 w-full h-full object-contain object-center drop-shadow-[0_18px_36px_rgba(0,0,0,0.85)]"
              draggable={false}
            />

            {/* Diagonal Specular Metallic Glint clipped strictly to Trophy Alpha Silhouette */}
            {!reducedMotion && (
              <div
                aria-hidden="true"
                className="absolute inset-0 z-20 pointer-events-none overflow-hidden"
                style={{
                  WebkitMaskImage: `url("${data.trophyImageUrl}")`,
                  maskImage: `url("${data.trophyImageUrl}")`,
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                  WebkitMaskSize: 'contain',
                  maskSize: 'contain',
                  WebkitMaskPosition: 'center',
                  maskPosition: 'center',
                }}
              >
                <div
                  className="ks-cine-trophy-sheen absolute -inset-y-12 left-0 w-24"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.16) 28%, rgba(255,255,255,0.92) 50%, rgba(255,248,220,0.22) 72%, transparent 100%)',
                  }}
                />
              </div>
            )}
          </div>

          {/* Glossy Floor Mirror Reflection of the Real Trophy */}
          <div
            aria-hidden="true"
            className="relative -mt-4 w-36 h-20 sm:w-48 sm:h-24 md:w-56 md:h-28 overflow-hidden pointer-events-none opacity-30"
            style={{
              WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 55%, transparent 100%)',
              maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 55%, transparent 100%)',
            }}
          >
            <img
              src={data.trophyImageUrl}
              alt=""
              className="w-full h-52 sm:h-68 md:h-76 object-contain object-bottom scale-y-[-0.58] blur-[1.8px]"
              draggable={false}
            />
          </div>
        </div>

        {/* LAYER 3: Sculpted Chrome Metallic CHAMPIONS + Club Logo & Name (Parallax Depth 3) */}
        <div
          className={`relative -mt-10 sm:-mt-14 flex flex-col items-center text-center transition-all duration-[1100ms] ease-out ${
            showChampionsTitle
              ? 'opacity-100 scale-100 translate-y-0'
              : 'opacity-0 scale-95 translate-y-6'
          }`}
          style={{
            transform:
              reducedMotion || !showChampionsTitle
                ? undefined
                : `translate3d(${parallax.x * -4}px, ${parallax.y * -3}px, 0)`,
          }}
        >
          {/* Large Sculpted Chrome CHAMPIONS Wordmark */}
          <div className="relative">
            <h1 className="ks-cine-chrome-text text-5xl sm:text-7xl md:text-8xl font-black tracking-[0.14em] leading-none uppercase">
              CHAMPIONS
            </h1>
            {!reducedMotion && (
              <div
                aria-hidden="true"
                className="ks-cine-chrome-sweep absolute inset-0 text-5xl sm:text-7xl md:text-8xl font-black tracking-[0.14em] leading-none uppercase pointer-events-none"
              >
                CHAMPIONS
              </div>
            )}
          </div>

          {/* Club Official Logo + Club Name + V-Count */}
          <div className="mt-2.5 sm:mt-3.5 flex items-center justify-center gap-3">
            {currentLogoUrl && (
              <div
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/95 p-1.5 flex items-center justify-center shadow-lg shrink-0"
                style={{ boxShadow: `0 0 24px rgba(${data.theme.glowRgb}, 0.55)` }}
              >
                <img
                  src={currentLogoUrl}
                  alt={data.championTeamName}
                  onError={() => setLogoUrlIdx((idx) => idx + 1)}
                  className="w-full h-full object-contain"
                  draggable={false}
                />
              </div>
            )}
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                  {data.championTeamName}
                </span>
                <span
                  className="px-2 py-0.5 rounded font-mono-stats font-black text-xs sm:text-sm border"
                  style={{
                    backgroundColor: `rgba(${data.theme.glowRgb}, 0.28)`,
                    borderColor: `rgba(${data.theme.glowRgb}, 0.72)`,
                    color: '#FFFFFF',
                  }}
                >
                  V{data.totalTitles}
                </span>
              </div>
              <div className="text-[11px] sm:text-xs font-bold text-white/75 tracking-wide">
                {data.kickerKo}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM SPORTS BROADCAST LOWER-THIRD INFO BAR + ACTION CONTROLS */}
      <div
        className={`relative z-30 w-full max-w-6xl mx-auto px-4 sm:px-8 pb-5 sm:pb-7 space-y-3 transition-all duration-700 ${
          showFinalControls
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-6 pointer-events-none'
        }`}
      >
        {/* Edge-to-edge Glass-Metal Broadcast Lower-Third Bar */}
        <div
          className="rounded-2xl bg-slate-950/78 backdrop-blur-xl border overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.75)]"
          style={{ borderColor: `rgba(${data.theme.glowRgb}, 0.45)` }}
        >
          <div
            className="h-[2.5px] w-full"
            style={{
              background: `linear-gradient(90deg, transparent, ${data.theme.primaryHex}, ${data.theme.accentHex}, transparent)`,
            }}
          />
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
            <div className="px-4 py-3">
              <div className="text-[10px] font-black tracking-[0.2em] uppercase text-white/55">
                KOREAN SERIES FINAL
              </div>
              <div className="mt-0.5 text-xs sm:text-sm font-black text-white truncate">
                vs {data.runnerUpTeamName}
              </div>
              <div
                className="text-[11px] font-mono-stats font-bold"
                style={{ color: data.theme.chromeTintHex }}
              >
                최종 전적 {data.seriesScore}
              </div>
            </div>

            <div className="px-4 py-3">
              <div className="text-[10px] font-black tracking-[0.2em] uppercase text-white/55">
                FRANCHISE RECORD
              </div>
              <div className="mt-0.5 text-xs sm:text-sm font-black text-white">
                구단 통산 {data.totalTitles}회 우승 (V{data.totalTitles})
              </div>
              <div className="text-[11px] text-white/65 truncate">
                {data.consecutiveTitles >= 2
                  ? `${data.consecutiveTitles}년 연속 우승`
                  : data.droughtYears && data.droughtYears >= 10
                  ? `${data.droughtYears}년 만의 우승`
                  : data.isIntegratedChampion
                  ? '정규시즌·한국시리즈 통합우승'
                  : `${data.season} KBO 챔피언`}
              </div>
            </div>

            <div className="px-4 py-3">
              <div className="text-[10px] font-black tracking-[0.2em] uppercase text-white/55">
                KOREAN SERIES MVP
              </div>
              <div className="mt-0.5 text-xs sm:text-sm font-black text-amber-300 truncate">
                {data.ksMvpName}
              </div>
              <div className="text-[11px] font-mono-stats text-white/75 truncate">
                {data.ksMvpSummary}
              </div>
            </div>

            <div className="px-4 py-3">
              <div className="text-[10px] font-black tracking-[0.2em] uppercase text-white/55">
                CHAMPIONSHIP LEADERSHIP
              </div>
              <div className="mt-0.5 text-xs sm:text-sm font-black text-white truncate">
                감독 {data.managerName}
              </div>
              <div className="text-[11px] text-white/75 truncate">
                단장 {data.gmName}
              </div>
            </div>
          </div>
        </div>

        {/* Sleek Broadcast Action Bar */}
        <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleReplay}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 backdrop-blur-md cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>다시 재생</span>
            </button>

            <button
              type="button"
              disabled={posterState === 'saving'}
              onClick={handleDownloadPoster}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 backdrop-blur-md disabled:opacity-60 cursor-pointer"
            >
              {posterState === 'saved' ? (
                <Check className="w-3.5 h-3.5 text-emerald-300" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>
                {posterState === 'saving'
                  ? '포스터 생성 중...'
                  : posterState === 'saved'
                  ? '포스터 저장 완료'
                  : '우승 기념 포스터 저장'}
              </span>
            </button>

            <button
              type="button"
              onClick={onViewNews}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 backdrop-blur-md cursor-pointer"
            >
              <Newspaper className="w-3.5 h-3.5" />
              <span>우승 뉴스 확인</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {awardsPending && onEnterAwards && (
              <button
                type="button"
                onClick={onEnterAwards}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 shadow-lg cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>{data.season} KBO 시상식 입장</span>
              </button>
            )}
            <button
              type="button"
              onClick={onReturnToOffice}
              className="px-4 py-2 rounded-xl text-white text-xs font-black inline-flex items-center gap-1.5 shadow-lg cursor-pointer border border-white/25"
              style={{
                background: `linear-gradient(135deg, ${data.theme.primaryHex}, rgba(${data.theme.glowRgb}, 0.85))`,
              }}
            >
              <Home className="w-3.5 h-3.5" />
              <span>단장실 복귀</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
