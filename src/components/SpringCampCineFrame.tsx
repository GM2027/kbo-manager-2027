import React, { useEffect, useRef, useState } from 'react';
import { FastForward, Volume2, VolumeX } from 'lucide-react';
import { audioManager, type SoundEventId } from '../audio/audioManager';
import { CINE_KEYFRAMES } from './springCampCinematicShared';

/**
 * 스프링캠프 시네마틱 공용 프레임
 * - 전체 화면 레터박스 · 진행 바 · 건너뛰기(버튼/ESC) · 사운드 ON/OFF
 * - 종료/건너뛰기 시 onComplete 1회만 호출 (중복 이벤트 방지) · 타이머·리스너 정리
 */
interface SpringCampCineFrameProps {
  durationMs: number;
  onComplete: () => void;
  lite: boolean;
  label: string;
  sound?: SoundEventId;
  accentHex: string;
  children: React.ReactNode;
}

export const SpringCampCineFrame: React.FC<SpringCampCineFrameProps> = ({
  durationMs,
  onComplete,
  lite,
  label,
  sound,
  accentHex,
  children,
}) => {
  const doneRef = useRef(false);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;
  const [muted, setMuted] = useState<boolean>(() => !audioManager.getSettings().masterEnabled);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    if (sound) audioManager.stopEvent(sound);
    completeRef.current();
  };

  useEffect(() => {
    const t = window.setTimeout(finish, durationMs);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', onKey);
    if (sound) audioManager.play(sound);
    const unsub = audioManager.subscribe((s) => setMuted(!s.masterEnabled));
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      unsub();
      if (sound) audioManager.stopEvent(sound);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[220] bg-black overflow-hidden select-none ${lite ? 'cine-lite' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      style={{ animation: `cineOverlayOut 450ms ease-in ${Math.max(0, durationMs - 450)}ms both` }}
    >
      <style>{CINE_KEYFRAMES}</style>
      <div className="absolute inset-0">{children}</div>

      {/* 시네마 레터박스 */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[5vh] bg-black/85" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[5vh] bg-black/85" />

      {/* 진행 바 */}
      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10">
        <div
          className="h-full origin-left"
          style={{ background: accentHex, animation: `cineProgress ${durationMs}ms linear both` }}
        />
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
