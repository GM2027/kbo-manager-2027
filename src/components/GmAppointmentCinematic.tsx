import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FastForward, Pause, Play, SkipBack, SkipForward, Trophy, Volume2, VolumeX } from 'lucide-react';
import { audioManager, type SoundEventId } from '../audio/audioManager';
import { KBO_TEAMS } from '../data/kboTeams';
import { TEAM_STADIUM_ASSET_CODE } from '../data/stadiumCatalog';
import type { CareerSave, TeamId } from '../types/kbo';
import { resolvePublicAssetUrl } from '../utils/assetUrl';
import { getActiveExpansionProfile } from '../utils/expansionClubRegistry';
import { loadCineImage, loadSpringCampCinematicSettings, prefersReducedMotion } from './springCampCinematicShared';
import { TeamLogo } from './TeamLogo';
import { stadiumEnglishName, teamColors, teamEnglishName, teamStadiumImage } from './gmFlowShared';
import commonNightImg from '../assets/images/title_kbo_stadium_hero_1795524143792.jpg';

/**
 * 단장 취임식 시네마틱 (구단 확정 → 신규 커리어 생성 후 1회 재생 → 단장실)
 *
 * 01 구단 부임 환영 → 02 신임 단장 공식 발표 → 03 취임 기자회견 → 04 계약 체결 → 05 홈구장 소개 → 06 단장실 입장
 * - 구단별 컴포넌트 없이 하나의 컴포넌트에서 선택 구단 데이터(이름·컬러·구장·시즌 목표)와 이미지를 동적으로 사용
 * - 이미지: public/cinematics/inauguration/{구단 코드}/0N_*.webp (구단 로고가 이미지에 포함 → 대형 로고 중복 배치 안 함)
 * - 이미지 누락(신생 구단 등) 시 공용 야간 구장 + 선택 구단 로고·팀 컬러로 대체 (타 구단 이미지 사용 안 함)
 * - 조작: 건너뛰기(ESC) · 이전/다음(←/→) · 일시정지(Space) · 음소거 · 진행 표시 / 탭 비활성화 시 자동 일시정지
 * - 현재·다음 장면 이미지만 미리 로딩 · 완료 콜백 1회 · 게임 데이터는 읽기만 함 (저장·계약·재정 변경 없음)
 */

interface Props {
  career: CareerSave;
  onComplete: () => void;
}

type SceneId = 'welcome' | 'announcement' | 'press' | 'contract' | 'stadium' | 'office';

interface SceneDef {
  id: SceneId;
  file: string;
  label: string;
  durationMs: number;
  /** 이미지 초점 (가로·세로 0~1) — 화면 비율이 달라도 핵심 피사체가 남도록 크롭 기준 */
  focus: [number, number];
  cues: { atMs: number; sound: SoundEventId; volume?: number }[];
}

const SCENES: SceneDef[] = [
  { id: 'welcome', file: '01_welcome', label: '구단 부임', durationMs: 3500, focus: [0.3, 0.5], cues: [{ atMs: 0, sound: 'cine_whoosh', volume: 0.5 }, { atMs: 250, sound: 'cine_title_hit', volume: 0.75 }] },
  { id: 'announcement', file: '02_announcement', label: '공식 발표', durationMs: 4000, focus: [0.62, 0.45], cues: [{ atMs: 0, sound: 'cine_whoosh', volume: 0.6 }, { atMs: 600, sound: 'cine_airport_chime', volume: 0.55 }] },
  { id: 'press', file: '03_press_conference', label: '취임 기자회견', durationMs: 4000, focus: [0.5, 0.5], cues: [{ atMs: 0, sound: 'cine_whoosh', volume: 0.5 }, { atMs: 650, sound: 'cine_camera_shutter' }, { atMs: 1650, sound: 'cine_camera_shutter', volume: 0.7 }] },
  { id: 'contract', file: '04_contract', label: '계약 체결', durationMs: 3000, focus: [0.64, 0.6], cues: [{ atMs: 0, sound: 'cine_whoosh', volume: 0.45 }, { atMs: 1150, sound: 'contract_sign' }] },
  { id: 'stadium', file: '05_stadium', label: '홈구장', durationMs: 5000, focus: [0.5, 0.55], cues: [{ atMs: 0, sound: 'cine_whoosh', volume: 0.45 }, { atMs: 350, sound: 'live_crowd_cheer', volume: 0.7 }] },
  { id: 'office', file: '06_gm_office', label: '단장실 입장', durationMs: 4500, focus: [0.74, 0.5], cues: [{ atMs: 0, sound: 'cine_whoosh', volume: 0.35 }, { atMs: 500, sound: 'cine_title_hit', volume: 0.35 }] },
];

/** 구단별 보정 (LG 이미지는 2.7:1 가로형 · 계약서 위치가 다름) */
const CLUB_TUNING: Partial<Record<string, { aspect?: number; focus?: Partial<Record<SceneId, [number, number]>>; stamp?: [number, number] }>> = {
  lg: { aspect: 1920 / 712, focus: { welcome: [0.64, 0.5], contract: [0.28, 0.6] }, stamp: [0.3, 0.76] },
};
const DEFAULT_ASPECT = 1672 / 941;
const DEFAULT_STAMP: [number, number] = [0.62, 0.68];
const CROSSFADE_MS = 700;
const PRELOAD_WAIT_MS = 2500;
const CONTROLS_HIDE_MS = 2600;

const KEYFRAMES = `
@keyframes gmSceneIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes gmKen { from { transform: scale(1.02); } to { transform: scale(1.1); } }
@keyframes gmDrift { from { transform: scale(1.06) translateX(1.2%); } to { transform: scale(1.1) translateX(-1.2%); } }
@keyframes gmPan { from { transform: scale(1.14) translateX(3%); } to { transform: scale(1.14) translateX(-3%); } }
@keyframes gmPush { from { transform: scale(1); } to { transform: scale(1.12); } }
@keyframes gmUp { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
@keyframes gmFromLeft { from { opacity: 0; transform: translateX(-48px); } to { opacity: 1; transform: translateX(0); } }
@keyframes gmFromRight { from { opacity: 0; transform: translateX(48px); } to { opacity: 1; transform: translateX(0); } }
@keyframes gmFromBottom { from { opacity: 0; transform: translateY(100%); } to { opacity: 1; transform: translateY(0); } }
@keyframes gmBar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes gmFlash { 0% { opacity: 0; } 25% { opacity: .22; } 100% { opacity: 0; } }
@keyframes gmStamp { 0% { opacity: 0; transform: translate(-50%, -50%) rotate(-12deg) scale(2.3); } 55% { opacity: 1; transform: translate(-50%, -50%) rotate(-12deg) scale(.93); } 100% { opacity: 1; transform: translate(-50%, -50%) rotate(-12deg) scale(1); } }
@keyframes gmShake { 0%, 100% { transform: translate(0, 0); } 25% { transform: translate(3px, -2px); } 50% { transform: translate(-2px, 2px); } 75% { transform: translate(1px, 1px); } }
@keyframes gmLightsUp { from { opacity: .62; } to { opacity: 0; } }
@keyframes gmToBlack { from { opacity: 0; } to { opacity: 1; } }
@keyframes gmGlow { 0%, 100% { opacity: .55; } 50% { opacity: .9; } }
@keyframes gmProgress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes gmTicker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes gmDot { 0%, 100% { opacity: .25; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-4px); } }
.gm-cine.gm-paused, .gm-cine.gm-paused * { animation-play-state: paused !important; }
.gm-cine.gm-lite .gm-move { animation: none !important; }
.gm-cine.gm-lite .gm-txt { animation-name: gmSceneIn !important; }
`;

/** 애니메이션 단축 (지속 · 지연 ms) */
function a(name: string, dur: number, delay = 0, ease = 'cubic-bezier(.22,1,.36,1)'): React.CSSProperties {
  return { animation: `${name} ${dur}ms ${ease} ${delay}ms both` };
}

function gmLabelOf(career: CareerSave): string {
  const raw = career.gmName?.trim();
  if (!raw || raw === '단장') return '신임 단장';
  return raw.endsWith('단장') ? raw : `${raw} 단장`;
}

/**
 * 장면 배경: 이미지 비율을 유지한 채 화면을 꽉 채우고(cover) 초점이 화면 안에 오도록 배치.
 * children 은 이미지 좌표계(%) 위에 겹쳐짐 (계약서 위 도장 등). 이미지 실패 시 공용 배경 + 구단 로고.
 */
const SceneImage: React.FC<{
  src: string | null;
  fallbackSrc: string;
  aspect: number;
  focus: [number, number];
  teamId: TeamId;
  tint: string;
  motion: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ src, fallbackSrc, aspect, focus, teamId, tint, motion, children }) => {
  const [failed, setFailed] = useState(!src);
  const [fx, fy] = focus;
  if (failed) {
    return (
      <div className="absolute inset-0 overflow-hidden bg-[#05080f]">
        <div className="gm-move absolute inset-0" style={motion}>
          <img src={fallbackSrc} alt="" draggable={false} className="absolute inset-0 w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${tint}66 0%, rgba(5,8,15,.55) 60%, rgba(5,8,15,.8) 100%)` }} />
        <div className="absolute right-[6vw] top-[12vh] w-[min(22vw,180px)] h-[min(22vw,180px)] rounded-full bg-white/95 p-[3%] flex items-center justify-center shadow-[0_16px_40px_rgba(0,0,0,.55)]">
          <TeamLogo teamId={teamId} size="xl" bare className="!w-full !h-full" />
        </div>
        <div className="absolute inset-0">{children}</div>
      </div>
    );
  }
  const W = `max(100vw, calc(100vh * ${aspect}))`;
  const H = `max(100vh, calc(100vw / ${aspect}))`;
  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      <div
        className="absolute"
        style={{
          width: W,
          height: H,
          left: `clamp(calc(100vw - ${W}), calc(50vw - ${W} * ${fx}), 0px)`,
          top: `clamp(calc(100vh - ${H}), calc(50vh - ${H} * ${fy}), 0px)`,
        }}
      >
        <div className="gm-move absolute inset-0" style={{ transformOrigin: `${fx * 100}% ${fy * 100}%`, ...motion }}>
          <img
            src={src!}
            alt=""
            draggable={false}
            decoding="async"
            onError={() => setFailed(true)}
            className="absolute inset-0 w-full h-full select-none"
          />
          {children}
        </div>
      </div>
    </div>
  );
};

export const GmAppointmentCinematic: React.FC<Props> = ({ career, onComplete }) => {
  const teamId = career.playerTeamId;
  const info = KBO_TEAMS[teamId];
  const exp = teamId === '신생' ? career.expansion?.profile ?? getActiveExpansionProfile() : null;
  const clubName = exp?.name || info.name;
  const english = teamEnglishName(teamId);
  const c = teamColors(teamId);
  const gmLabel = gmLabelOf(career);
  const season = career.season;
  const code = TEAM_STADIUM_ASSET_CODE[teamId] ?? 'expansion';
  const tuning = CLUB_TUNING[code] ?? {};
  const aspect = tuning.aspect ?? DEFAULT_ASPECT;
  const stamp = tuning.stamp ?? DEFAULT_STAMP;
  /** 신생 구단은 전용 이미지가 없으므로 바로 대체 배경 사용 */
  const hasClubImages = teamId !== '신생';
  const lite = useMemo(() => loadSpringCampCinematicSettings().lite || prefersReducedMotion(), []);

  const stadiumName = useMemo(() => {
    const id = career.stadiumSystem?.teamOps?.[teamId]?.currentStadiumId;
    const st = id ? career.stadiumSystem?.stadiums?.[id] : undefined;
    return st?.name || exp?.stadiumName || info.stadium;
  }, [career, teamId, exp, info]);
  const stadiumEn = stadiumEnglishName(stadiumName);
  const ownStadiumImg = useMemo(() => {
    const id = career.stadiumSystem?.teamOps?.[teamId]?.currentStadiumId;
    const st = id ? career.stadiumSystem?.stadiums?.[id] : undefined;
    const path = st?.imagePath || exp?.stadiumImagePath;
    return path ? resolvePublicAssetUrl(path) : teamStadiumImage(teamId);
  }, [career, teamId, exp]);
  /** 시즌 목표: 실제 게임 데이터만 사용 (없으면 숨김) */
  const seasonGoal = exp?.clubGoal || career.ownerEval?.targetRankLabel || '';

  const srcOf = useCallback(
    (i: number) => (hasClubImages ? resolvePublicAssetUrl(`/cinematics/inauguration/${code}/${SCENES[i].file}.webp`) : null),
    [hasClubImages, code]
  );
  const fallbackOf = (i: number) => (SCENES[i].id === 'stadium' ? ownStadiumImg : commonNightImg);

  // ── 재생 상태 ──────────────────────────────────────────
  const [idx, setIdx] = useState(0);
  const [epoch, setEpoch] = useState(0);
  const [prev, setPrev] = useState<{ i: number; epoch: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const [autoPaused, setAutoPaused] = useState(false);
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});
  const [muted, setMuted] = useState<boolean>(() => !audioManager.getSettings().masterEnabled);
  const [controlsVisible, setControlsVisible] = useState(true);

  const doneRef = useRef(false);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;
  const elapsedRef = useRef(0);
  const resetElapsedRef = useRef(true);
  const hideTimerRef = useRef<number | null>(null);

  const allSounds = useMemo(() => Array.from(new Set(SCENES.flatMap((s) => s.cues.map((q) => q.sound)))), []);
  const stopSounds = useCallback(() => {
    for (const s of allSounds) audioManager.stopEvent(s);
  }, [allSounds]);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    stopSounds();
    completeRef.current();
  }, [stopSounds]);

  const goTo = useCallback(
    (next: number) => {
      if (doneRef.current) return;
      if (next >= SCENES.length) {
        finish();
        return;
      }
      const target = Math.max(0, next);
      stopSounds();
      resetElapsedRef.current = true;
      setPrev(target !== idx ? { i: idx, epoch } : null);
      setIdx(target);
      setEpoch((e) => e + 1);
    },
    [finish, idx, epoch, stopSounds]
  );

  // 이미지 로딩: 현재 장면은 표시 전에 대기(최대 2.5초) · 다음 장면은 미리 로딩
  useEffect(() => {
    let alive = true;
    const mark = (i: number) => alive && setLoaded((m) => (m[i] ? m : { ...m, [i]: true }));
    const cur = srcOf(idx);
    if (!loaded[idx]) {
      const t = window.setTimeout(() => mark(idx), PRELOAD_WAIT_MS);
      (cur ? loadCineImage(cur) : Promise.resolve()).then(() => {
        window.clearTimeout(t);
        mark(idx);
      });
    }
    const nxt = idx + 1 < SCENES.length ? srcOf(idx + 1) : null;
    if (nxt) loadCineImage(nxt).then(() => mark(idx + 1));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, srcOf]);

  const ready = !!loaded[idx];
  const scene = SCENES[idx];

  // 장면 타이머 · 효과음 (일시정지 시 남은 시간 보존)
  useEffect(() => {
    if (!ready || paused || doneRef.current) return;
    if (resetElapsedRef.current) {
      elapsedRef.current = 0;
      resetElapsedRef.current = false;
    }
    const base = elapsedRef.current;
    const startedAt = performance.now();
    const timers: number[] = [window.setTimeout(() => goTo(idx + 1), Math.max(0, scene.durationMs - base))];
    for (const cue of scene.cues) {
      if (cue.atMs < base) continue;
      timers.push(
        window.setTimeout(() => {
          if (!doneRef.current) audioManager.play(cue.sound, cue.volume ? { volumeScale: cue.volume } : undefined);
        }, cue.atMs - base)
      );
    }
    return () => {
      for (const t of timers) window.clearTimeout(t);
      if (!resetElapsedRef.current) elapsedRef.current = base + (performance.now() - startedAt);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, epoch, ready, paused]);

  // 크로스페이드가 끝난 이전 장면 제거
  useEffect(() => {
    if (prev === null || !ready) return;
    const t = window.setTimeout(() => setPrev(null), CROSSFADE_MS + 50);
    return () => window.clearTimeout(t);
  }, [prev, ready, epoch]);

  // 조작 UI 표시 (마우스 이동 · 터치 시 잠시 표시)
  const pokeControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => setControlsVisible(false), CONTROLS_HIDE_MS);
  }, []);

  const togglePause = useCallback(() => {
    setAutoPaused(false);
    setPaused((p) => {
      if (!p) stopSounds();
      return !p;
    });
  }, [stopSounds]);

  // 키보드 · 음소거 구독 · 탭 비활성화 시 자동 일시정지 · 정리
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        finish();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goTo(idx + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(idx - 1);
      } else if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        togglePause();
      }
      pokeControls();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finish, goTo, idx, togglePause, pokeControls]);

  useEffect(() => {
    const unsub = audioManager.subscribe((s) => setMuted(!s.masterEnabled));
    const onVis = () => {
      if (document.hidden) {
        setPaused((p) => {
          if (!p) {
            setAutoPaused(true);
            stopSounds();
          }
          return true;
        });
      } else {
        setAutoPaused((ap) => {
          if (ap) setPaused(false);
          return false;
        });
      }
    };
    document.addEventListener('visibilitychange', onVis);
    pokeControls();
    return () => {
      unsub();
      document.removeEventListener('visibilitychange', onVis);
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      stopSounds();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const motionFor = (s: SceneDef): React.CSSProperties => {
    const d = s.durationMs + CROSSFADE_MS;
    switch (s.id) {
      case 'welcome':
        return { animation: `gmKen ${d}ms ease-out both` };
      case 'announcement':
        return { animation: `gmDrift ${d}ms ease-in-out both` };
      case 'press':
        return { animation: `gmKen ${d}ms ease-out both` };
      case 'contract':
        return { animation: `gmPush ${d}ms cubic-bezier(.3,.1,.3,1) both` };
      case 'stadium':
        return { animation: `gmPan ${d}ms ease-in-out both` };
      case 'office':
        return { animation: `gmPush ${d}ms ease-out both` };
      default:
        return {};
    }
  };

  const renderScene = (i: number, isCurrent: boolean, sceneEpoch: number) => {
    const s = SCENES[i];
    const focus = tuning.focus?.[s.id] ?? s.focus;
    const bg = (children?: React.ReactNode) => (
      <SceneImage
        src={srcOf(i)}
        fallbackSrc={fallbackOf(i)}
        aspect={aspect}
        focus={focus}
        teamId={teamId}
        tint={c.primary}
        motion={motionFor(s)}
      >
        {children}
      </SceneImage>
    );
    const wrapStyle: React.CSSProperties = isCurrent ? a('gmSceneIn', i === 0 ? 900 : CROSSFADE_MS, 0, 'ease-out') : {};

    let body: React.ReactNode = null;
    switch (s.id) {
      case 'welcome':
        body = (
          <>
            {bg()}
            <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-black/80 via-black/25 sm:from-transparent sm:via-black/20 to-transparent sm:to-black/80" />
            <div
              className="gm-move absolute -right-[10vw] top-1/2 -translate-y-1/2 w-[60vw] h-[80vh] rounded-full blur-3xl"
              style={{ background: `radial-gradient(circle, ${c.bright}55 0%, transparent 65%)`, animation: 'gmGlow 3.2s ease-in-out infinite' }}
            />
            <div className="absolute left-[7vw] right-[7vw] bottom-[14vh] sm:left-auto sm:right-[6vw] sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:max-w-[46vw] text-left sm:text-right">
              <div className="gm-txt font-black italic tracking-[0.2em] text-white/85 text-[clamp(14px,1.8vw,24px)]" style={a('gmFromRight', 700, 350)}>
                WELCOME TO
              </div>
              <div
                className="gm-txt mt-1 font-black italic uppercase text-white leading-[0.92] tracking-tight text-[clamp(38px,6.6vw,104px)] drop-shadow-[0_8px_30px_rgba(0,0,0,.75)]"
                style={a('gmFromRight', 800, 550)}
              >
                {english}
              </div>
              <div className="mt-3 sm:ml-auto h-[3px] w-28 origin-left sm:origin-right" style={{ background: c.bright, ...a('gmBar', 500, 1050) }} />
              <div className="gm-txt mt-3 text-white font-extrabold text-[clamp(16px,2vw,28px)] drop-shadow" style={a('gmUp', 600, 1250)}>
                {clubName} 단장으로 부임합니다
              </div>
              <div className="gm-txt mt-1 text-white/70 text-xs sm:text-sm font-bold" style={a('gmUp', 600, 1500)}>
                {gmLabel} · {season}시즌
              </div>
            </div>
          </>
        );
        break;

      case 'announcement':
        body = (
          <>
            {bg()}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/30" />
            <div className="gm-txt absolute left-[5vw] top-[6vh] flex items-center gap-2" style={a('gmFromLeft', 600, 250)}>
              <span className="px-2.5 py-1 rounded-sm text-[11px] sm:text-xs font-black tracking-[0.18em] text-white" style={{ background: c.primary }}>
                OFFICIAL ANNOUNCEMENT
              </span>
              <span className="px-2 py-1 rounded-sm bg-black/55 text-[11px] sm:text-xs font-bold text-white/85 tracking-wide">KBO GM NEWS</span>
            </div>
            {/* 뉴스 하단 자막 */}
            <div className="absolute left-0 right-0 bottom-[9vh] sm:bottom-[11vh] px-[4vw]">
              <div className="overflow-hidden" style={{ ...a('gmFromBottom', 600, 450) }}>
                <div className="flex items-stretch max-w-[1180px]">
                  <div className="shrink-0 flex items-center justify-center px-3 sm:px-5 bg-white" style={{ borderLeft: `6px solid ${c.primary}` }}>
                    <TeamLogo teamId={teamId} size="lg" bare className="!w-11 !h-11 sm:!w-16 sm:!h-16" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="h-7 sm:h-8 flex items-center px-3 sm:px-4 text-[11px] sm:text-[13px] font-black tracking-[0.14em] text-white" style={{ background: `linear-gradient(90deg, ${c.primary}, ${c.secondary})` }}>
                      {season} 시즌 · 구단 공식 발표
                    </div>
                    <div className="bg-[#f3f5f8] px-3 sm:px-4 py-2 sm:py-3">
                      <div className="gm-txt text-[#0b1020] font-black text-[clamp(17px,2.6vw,36px)] leading-tight truncate" style={a('gmFromLeft', 600, 800)}>
                        {clubName}, 신임 단장 선임 발표
                      </div>
                      <div className="gm-txt mt-0.5 text-slate-600 font-bold text-[clamp(12px,1.4vw,18px)] truncate" style={a('gmFromLeft', 600, 1050)}>
                        새로운 시즌을 위한 구단 운영 체제 출범
                      </div>
                    </div>
                  </div>
                </div>
                <div className="max-w-[1180px] h-7 sm:h-8 bg-[#0b1020]/90 overflow-hidden flex items-center">
                  <div className="gm-move whitespace-nowrap text-[11px] sm:text-[13px] font-bold text-white/80" style={{ animation: 'gmTicker 18s linear infinite' }}>
                    {Array.from({ length: 2 }, (_, k) => (
                      <span key={k} className="inline-block pr-10">
                        {gmLabel} 선임 · {clubName} {season}시즌 프런트 출범 · 연고지 {exp?.cityLabel || info.city} · 홈구장 {stadiumName} ·{' '}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        );
        break;

      case 'press':
        body = (
          <>
            {bg()}
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent" />
            <div className="pointer-events-none absolute inset-0 bg-white" style={a('gmFlash', 520, 650, 'ease-out')} />
            <div className="pointer-events-none absolute inset-0 bg-white" style={a('gmFlash', 480, 1650, 'ease-out')} />
            <div className="absolute left-[6vw] top-1/2 -translate-y-1/2 max-w-[44vw] min-w-[260px]">
              <div className="h-[3px] w-20 origin-left mb-3" style={{ background: c.bright, ...a('gmBar', 500, 300) }} />
              <div className="gm-txt font-black italic tracking-[0.16em] text-white/85 text-[clamp(13px,1.6vw,20px)]" style={a('gmFromLeft', 600, 400)}>
                NEW GENERAL MANAGER
              </div>
              <div className="gm-txt mt-1 font-black text-white text-[clamp(30px,4.6vw,68px)] leading-[1.02] drop-shadow-[0_6px_24px_rgba(0,0,0,.7)]" style={a('gmFromLeft', 700, 600)}>
                {clubName}
              </div>
              <div className="gm-txt mt-2 text-white/90 font-extrabold text-[clamp(15px,1.9vw,26px)]" style={a('gmUp', 600, 950)}>
                신임 단장 취임 기자회견
              </div>
              <div className="gm-txt mt-1 text-white/60 font-bold text-xs sm:text-sm" style={a('gmUp', 600, 1200)}>
                {gmLabel}
              </div>
            </div>
          </>
        );
        break;

      case 'contract':
        body = (
          <>
            <div className="absolute inset-0 gm-move" style={isCurrent ? { animation: 'gmShake 200ms linear 1150ms 1' } : undefined}>
              {bg(
                <div
                  className="absolute"
                  style={{ left: `${stamp[0] * 100}%`, top: `${stamp[1] * 100}%`, ...a('gmStamp', 420, 1000, 'cubic-bezier(.2,1.4,.4,1)') }}
                >
                  <div
                    className="w-[clamp(110px,11vw,200px)] aspect-square rounded-full border-[5px] border-[#c8102e] flex flex-col items-center justify-center text-[#c8102e] bg-white/10 opacity-90 drop-shadow-[0_2px_2px_rgba(120,0,0,.25)]"
                    style={{ boxShadow: 'inset 0 0 0 4px rgba(255,255,255,.0), inset 0 0 0 7px #c8102e' }}
                  >
                    <span className="text-[clamp(9px,0.8vw,13px)] font-black tracking-[0.22em]">{english.split(' ')[0]}</span>
                    <span className="text-[clamp(20px,2.1vw,38px)] font-black leading-none tracking-tight">계약 완료</span>
                    <span className="mt-0.5 text-[clamp(8px,0.7vw,11px)] font-black tracking-[0.2em]">CONTRACT</span>
                  </div>
                </div>
              )}
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/20 pointer-events-none" />
            <div className="absolute left-[6vw] top-[10vh] max-w-[80vw]">
              <div className="gm-txt font-black italic text-white tracking-tight text-[clamp(28px,4.4vw,64px)] leading-none drop-shadow-[0_6px_24px_rgba(0,0,0,.7)]" style={a('gmFromLeft', 600, 1300)}>
                CONTRACT FINALIZED
              </div>
              <div className="mt-3 h-[3px] w-24 origin-left" style={{ background: c.bright, ...a('gmBar', 450, 1550) }} />
              <div className="gm-txt mt-3 text-white/90 font-extrabold text-[clamp(15px,1.9vw,26px)]" style={a('gmUp', 550, 1650)}>
                새로운 도전이 시작됩니다
              </div>
            </div>
          </>
        );
        break;

      case 'stadium':
        body = (
          <>
            {bg()}
            <div className="pointer-events-none absolute inset-0 bg-black" style={a('gmLightsUp', 1600, 150, 'ease-out')} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
            <div className="absolute left-[6vw] right-[6vw] bottom-[11vh] flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
              <div className="min-w-0">
                <div className="gm-txt font-black italic tracking-[0.3em] text-[clamp(13px,1.5vw,20px)]" style={{ color: '#f5d77a', ...a('gmFromLeft', 600, 500) }}>
                  OUR HOME
                </div>
                <div className="gm-txt mt-1 font-black text-white text-[clamp(30px,4.6vw,70px)] leading-[1.02] drop-shadow-[0_6px_24px_rgba(0,0,0,.7)]" style={a('gmFromLeft', 750, 700)}>
                  {stadiumName}
                </div>
                {stadiumEn && (
                  <div className="gm-txt mt-1 font-bold italic tracking-[0.12em] text-white/65 text-[clamp(12px,1.4vw,19px)] uppercase" style={a('gmFromLeft', 650, 950)}>
                    {stadiumEn}
                  </div>
                )}
              </div>
              {seasonGoal && (
                <div
                  className="gm-txt shrink-0 self-start sm:self-auto flex items-center gap-3 rounded-lg border border-[#f5d77a]/45 bg-black/55 backdrop-blur-sm px-4 py-3 shadow-[0_10px_30px_rgba(0,0,0,.5)]"
                  style={a('gmFromRight', 650, 1500)}
                >
                  <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'radial-gradient(circle at 35% 30%, #fff3c4, #d4a537 60%, #8a6414)' }}>
                    <Trophy className="w-6 h-6 text-[#3b2a05]" />
                  </div>
                  <div>
                    <div className="text-[10px] sm:text-[11px] font-black tracking-[0.28em] text-[#f5d77a]">SEASON GOAL</div>
                    <div className="text-white font-black text-[clamp(15px,1.6vw,22px)] leading-tight">{seasonGoal}</div>
                  </div>
                </div>
              )}
            </div>
          </>
        );
        break;

      case 'office':
        body = (
          <>
            {bg()}
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/25 to-transparent" />
            <div className="absolute left-[6vw] top-1/2 -translate-y-1/2 max-w-[48vw] min-w-[260px]">
              <div className="gm-txt font-black italic text-white tracking-tight text-[clamp(36px,5.6vw,88px)] leading-none drop-shadow-[0_8px_30px_rgba(0,0,0,.75)]" style={a('gmFromLeft', 800, 500)}>
                WELCOME, GM
              </div>
              <div className="mt-4 h-[3px] w-24 origin-left" style={{ background: c.bright, ...a('gmBar', 500, 1000) }} />
              <div className="gm-txt mt-4 text-white/90 font-extrabold text-[clamp(16px,1.9vw,27px)] leading-snug" style={a('gmUp', 700, 1250)}>
                이제, 구단의 미래를 이끌어가십시오.
              </div>
              <div className="gm-txt mt-2 text-white/60 font-bold text-xs sm:text-sm" style={a('gmUp', 600, 1550)}>
                {clubName} · {gmLabel}
              </div>
            </div>
            {isCurrent && <div className="pointer-events-none absolute inset-0 bg-black" style={a('gmToBlack', 800, s.durationMs - 800, 'ease-in')} />}
          </>
        );
        break;
    }

    return (
      <div key={`scene-${i}-${sceneEpoch}`} className="absolute inset-0" style={wrapStyle} aria-hidden={!isCurrent}>
        {body}
      </div>
    );
  };

  return (
    <div
      className={`gm-cine fixed inset-0 z-[220] bg-black overflow-hidden select-none ${paused ? 'gm-paused' : ''} ${lite ? 'gm-lite' : ''} ${
        controlsVisible || paused ? '' : 'cursor-none'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={`${clubName} 단장 취임식`}
      aria-busy={!ready}
      onMouseMove={pokeControls}
      onTouchStart={pokeControls}
    >
      <style>{KEYFRAMES}</style>

      {ready ? (
        <>
          {prev !== null && prev.i !== idx && renderScene(prev.i, false, prev.epoch)}
          {renderScene(idx, true, epoch)}
        </>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center gap-2" aria-label="연출 준비 중">
          {[0, 1, 2].map((k) => (
            <span key={k} className="w-2 h-2 rounded-full" style={{ background: c.bright, animation: `gmDot 900ms ease-in-out ${k * 150}ms infinite` }} />
          ))}
        </div>
      )}

      {/* 상단: 장면 표시 · 건너뛰기 (항상 표시) */}
      <div className="absolute top-3 sm:top-4 left-3 sm:left-5 right-3 sm:right-5 flex items-center justify-between pointer-events-none">
        <div
          className={`text-[10px] sm:text-[11px] font-black tracking-[0.24em] text-white/70 transition-opacity duration-300 ${controlsVisible || paused ? 'opacity-100' : 'opacity-0'}`}
        >
          {String(idx + 1).padStart(2, '0')} / {String(SCENES.length).padStart(2, '0')} · {scene.label}
          {paused && <span className="ml-2 text-white">· 일시정지</span>}
        </div>
        <button
          type="button"
          onClick={finish}
          className="pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-black/45 hover:bg-black/70 text-white text-xs font-bold tracking-wide cursor-pointer"
        >
          <FastForward className="w-3.5 h-3.5" /> 건너뛰기 <span className="hidden sm:inline text-white/50">ESC</span>
        </button>
      </div>

      {/* 하단: 조작 (마우스 이동·터치 시 표시) */}
      <div
        className={`absolute inset-x-0 bottom-0 pb-[max(10px,env(safe-area-inset-bottom))] pt-10 bg-gradient-to-t from-black/70 to-transparent transition-opacity duration-300 ${
          controlsVisible || paused ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-center gap-1.5 sm:gap-2">
          {[
            { label: '이전 장면', icon: SkipBack, onClick: () => goTo(idx - 1) },
            { label: paused ? '재생' : '일시정지', icon: paused ? Play : Pause, onClick: togglePause, big: true },
            { label: '다음 장면', icon: SkipForward, onClick: () => goTo(idx + 1) },
            { label: muted ? '사운드 켜기' : '사운드 끄기', icon: muted ? VolumeX : Volume2, onClick: () => audioManager.toggleMasterMute() },
          ].map(({ label, icon: Icon, onClick, big }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              title={label}
              onClick={() => {
                onClick();
                pokeControls();
              }}
              className={`${big ? 'w-11 h-11' : 'w-9 h-9'} rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center cursor-pointer`}
            >
              <Icon className={big ? 'w-5 h-5' : 'w-4 h-4'} />
            </button>
          ))}
        </div>
      </div>

      {/* 진행 표시 (장면별 구간) — 항상 얇게 표시 */}
      <div className="absolute inset-x-0 bottom-0 flex gap-[3px] h-[3px] px-0">
        {SCENES.map((s, i) => (
          <div key={s.id} className="relative flex-1 bg-white/15 overflow-hidden" style={{ flexGrow: s.durationMs }}>
            {i < idx && <div className="absolute inset-0" style={{ background: c.bright }} />}
            {i === idx && ready && (
              <div key={epoch} className="absolute inset-0 origin-left" style={{ background: c.bright, animation: `gmProgress ${s.durationMs}ms linear both` }} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
