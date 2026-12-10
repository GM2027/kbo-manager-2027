import React, { useEffect, useRef, useState } from 'react';
import { FastForward, Volume2, VolumeX } from 'lucide-react';
import { audioManager, type SoundEventId } from '../audio/audioManager';
import {
  CINE_KEYFRAMES,
  loadCineImage,
  MAP_H,
  MAP_KOREA_PATH,
  MAP_LAND_PATHS,
  MAP_REFERENCE_CITIES,
  MAP_SEA_LABELS,
  MAP_W,
  projectLonLat,
} from './springCampCinematicShared';

/**
 * 스프링캠프 시네마틱 공용 프레임
 * - 전체 화면 레터박스 · 진행 바 · 건너뛰기(버튼/ESC) · 사운드 ON/OFF
 * - 사용 이미지를 모두 불러온 뒤 타임라인 시작 (최대 대기 시간 초과 시 그대로 시작 · 실패 이미지는 대체 배경)
 * - 장면별 효과음 큐 재생 · 종료/건너뛰기 시 정지
 * - 종료/건너뛰기 시 onComplete 1회만 호출 (중복 이벤트 방지) · 타이머·리스너 정리
 */
export interface CineSoundCue {
  atMs: number;
  sound: SoundEventId;
  volume?: number;
}

interface SpringCampCineFrameProps {
  durationMs: number;
  onComplete: () => void;
  lite: boolean;
  label: string;
  sound?: SoundEventId;
  /** 장면별 효과음 (타임라인 기준 ms) */
  cues?: CineSoundCue[];
  /** 재생 전 미리 불러올 이미지 URL */
  images?: string[];
  accentHex: string;
  children: React.ReactNode;
}

const MAX_PRELOAD_WAIT_MS = 1800;

export const SpringCampCineFrame: React.FC<SpringCampCineFrameProps> = ({
  durationMs,
  onComplete,
  lite,
  label,
  sound,
  cues,
  images,
  accentHex,
  children,
}) => {
  const doneRef = useRef(false);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;
  const soundsRef = useRef<SoundEventId[]>([...(sound ? [sound] : []), ...(cues ?? []).map((c) => c.sound)]);
  const [muted, setMuted] = useState<boolean>(() => !audioManager.getSettings().masterEnabled);
  const [ready, setReady] = useState<boolean>(() => !images || images.length === 0);

  const stopSounds = () => {
    for (const s of soundsRef.current) audioManager.stopEvent(s);
  };

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    stopSounds();
    completeRef.current();
  };

  // 이미지 사전 로딩 대기
  useEffect(() => {
    if (ready) return;
    let alive = true;
    const timeout = window.setTimeout(() => alive && setReady(true), MAX_PRELOAD_WAIT_MS);
    Promise.all((images ?? []).map(loadCineImage)).then(() => {
      if (alive) setReady(true);
    });
    return () => {
      alive = false;
      window.clearTimeout(timeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 건너뛰기(ESC) · 음소거 상태 구독 — 로딩 중에도 동작
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', onKey);
    const unsub = audioManager.subscribe((s) => setMuted(!s.masterEnabled));
    return () => {
      window.removeEventListener('keydown', onKey);
      unsub();
      stopSounds();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 타임라인 시작 (로딩 완료 후)
  useEffect(() => {
    // 로딩 중 건너뛴 경우 타임라인·사운드를 시작하지 않음
    if (!ready || doneRef.current) return;
    const timers: number[] = [window.setTimeout(finish, durationMs)];
    if (sound) audioManager.play(sound);
    for (const cue of cues ?? []) {
      timers.push(
        window.setTimeout(() => {
          if (!doneRef.current) audioManager.play(cue.sound, cue.volume ? { volumeScale: cue.volume } : undefined);
        }, cue.atMs)
      );
    }
    return () => {
      for (const t of timers) window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  return (
    <div
      className={`fixed inset-0 z-[220] bg-black overflow-hidden select-none ${lite ? 'cine-lite' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      aria-busy={!ready}
      style={ready ? { animation: `cineOverlayOut 450ms ease-in ${Math.max(0, durationMs - 450)}ms both` } : undefined}
    >
      <style>{CINE_KEYFRAMES}</style>
      {ready ? (
        <div className="absolute inset-0">{children}</div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center gap-2" aria-label="연출 준비 중">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-2 h-2 rounded-full"
              style={{ background: accentHex, animation: `cineLoadDot 900ms ease-in-out ${i * 150}ms infinite` }}
            />
          ))}
        </div>
      )}

      {/* 시네마 레터박스 */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[5vh] bg-black/85" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[5vh] bg-black/85" />

      {/* 진행 바 */}
      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10">
        {ready && (
          <div className="h-full origin-left" style={{ background: accentHex, animation: `cineProgress ${durationMs}ms linear both` }} />
        )}
      </div>

      <div className="absolute top-[calc(5vh+10px)] right-3 sm:right-5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => audioManager.toggleMasterMute()}
          aria-label={muted ? '사운드 켜기' : '사운드 끄기'}
          className="p-2 rounded-md bg-black/45 hover:bg-black/70 text-white/90 cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={finish}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-black/45 hover:bg-black/70 text-white text-xs font-bold tracking-wide cursor-pointer"
        >
          <FastForward className="w-3.5 h-3.5" /> 건너뛰기 <span className="hidden sm:inline text-white/50">ESC</span>
        </button>
      </div>
    </div>
  );
};

/** 이미지 + 로딩 실패 시 팀 컬러 그라데이션 대체 배경 */
export const CineImage: React.FC<{
  src: string;
  fallback: string;
  className?: string;
  style?: React.CSSProperties;
}> = ({ src, fallback, className = '', style }) => {
  const [failed, setFailed] = useState(false);
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: fallback }}>
      {!failed && (
        <img
          src={src}
          alt=""
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover ${className}`}
          style={{ willChange: 'transform', ...style }}
        />
      )}
    </div>
  );
};

/**
 * 비행 경로 지도 공용 배경 레이어 (SVG <g> 내부용)
 * - 바다 그라데이션 · 경위선 · 입체감 있는 육지 · 참고 도시 · 바다 이름 · 대한민국 강조
 */
export const CineMapBase: React.FC<{ idPrefix: string; unit: number; koreaColor: string; avoid?: { x: number; y: number }[] }> = ({
  idPrefix,
  unit,
  koreaColor,
  avoid = [],
}) => (
  <>
    <defs>
      <radialGradient id={`${idPrefix}Ocean`} cx="50%" cy="40%" r="80%">
        <stop offset="0%" stopColor="#0f3157" />
        <stop offset="60%" stopColor="#081d36" />
        <stop offset="100%" stopColor="#030912" />
      </radialGradient>
      <linearGradient id={`${idPrefix}Land`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#24507a" />
        <stop offset="100%" stopColor="#163a5c" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width={MAP_W} height={MAP_H} fill={`url(#${idPrefix}Ocean)`} />
    {/* 경위선 (10° 간격) */}
    <g stroke="rgba(148,197,255,0.09)" strokeWidth={0.7 * unit}>
      {Array.from({ length: 18 }, (_, i) => {
        const x = projectLonLat(100 + i * 10, 0).x;
        return <line key={`v${i}`} x1={x} y1={0} x2={x} y2={MAP_H} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const y = projectLonLat(100, 60 - i * 10).y;
        return <line key={`h${i}`} x1={0} y1={y} x2={MAP_W} y2={y} strokeDasharray={i === 6 ? `${4 * unit} ${3 * unit}` : undefined} />;
      })}
    </g>
    {/* 육지 그림자 → 육지 → 해안선 하이라이트 */}
    <g fill="#020812" opacity={0.55} transform={`translate(${1.6 * unit} ${2.2 * unit})`}>
      {MAP_LAND_PATHS.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </g>
    <g fill={`url(#${idPrefix}Land)`} stroke="rgba(150,205,255,0.55)" strokeWidth={0.7 * unit} strokeLinejoin="round">
      {MAP_LAND_PATHS.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </g>
    {/* 바다 이름 */}
    <g fill="rgba(170,210,255,0.28)" fontWeight={700} textAnchor="middle" style={{ letterSpacing: '0.2em' }}>
      {MAP_SEA_LABELS.map((s) => {
        const p = projectLonLat(s.lon, s.lat);
        return (
          <text key={s.name} x={p.x} y={p.y} fontSize={s.size * unit} fontStyle="italic">
            {s.name}
          </text>
        );
      })}
    </g>
    {/* 참고 도시 */}
    <g>
      {MAP_REFERENCE_CITIES.map((c) => ({ ...c, p: projectLonLat(c.lon, c.lat) }))
        // 출발·도착 마커 라벨과 겹치는 참고 도시는 숨김
        .filter(({ p }) => avoid.every((a) => Math.hypot(a.x - p.x, a.y - p.y) > 48 * unit))
        .map(({ p, ...c }) => {
        return (
          <g key={c.name}>
            <circle cx={p.x} cy={p.y} r={1.8 * unit} fill="rgba(226,240,255,0.7)" />
            <text x={p.x + 4 * unit} y={p.y + 3 * unit} fontSize={8 * unit} fill="rgba(226,240,255,0.55)" fontWeight={600}>
              {c.name}
            </text>
          </g>
        );
      })}
    </g>
    <path d={MAP_KOREA_PATH} fill={koreaColor} fillOpacity={0.9} stroke="#fff" strokeWidth={0.8 * unit} strokeLinejoin="round" />
  </>
);

/** 출발·도착 지점 마커 (도착 시 퍼지는 원 효과) */
export const CineMapMarker: React.FC<{
  x: number;
  y: number;
  unit: number;
  color: string;
  label: string;
  pingDelayMs?: number;
  labelSide?: 'left' | 'right';
  labelBelow?: boolean;
}> = ({ x, y, unit, color, label, pingDelayMs, labelSide = 'right', labelBelow = false }) => (
  <g>
    {pingDelayMs !== undefined &&
      [0, 450].map((d) => (
        <circle
          key={d}
          className="cine-ping cine-move"
          cx={x}
          cy={y}
          r={7 * unit}
          fill="none"
          stroke={color}
          strokeWidth={1.6 * unit}
          style={{ animation: `cinePing 1100ms ease-out ${pingDelayMs + d}ms both` }}
        />
      ))}
    <circle cx={x} cy={y} r={5.5 * unit} fill={color} stroke="#fff" strokeWidth={1.4 * unit} />
    <text
      x={labelSide === 'right' ? x + 9 * unit : x - 9 * unit}
      y={labelBelow ? y + 20 * unit : y - 11 * unit}
      textAnchor={labelSide === 'right' ? 'start' : 'end'}
      fill="#fff"
      fontSize={12 * unit}
      fontWeight={800}
      stroke="rgba(0,0,0,0.55)"
      strokeWidth={2.4 * unit}
      paintOrder="stroke"
    >
      {label}
    </text>
  </g>
);
