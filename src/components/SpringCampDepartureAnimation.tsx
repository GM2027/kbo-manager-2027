import React, { useEffect, useMemo, useState } from 'react';
import { FastForward, MapPin, Plane, PlaneLanding, PlaneTakeoff, Sun, Users } from 'lucide-react';
import { KBO_TEAMS } from '../data/kboTeams';
import type { TeamId } from '../types/kbo';
import { TeamLogo } from './TeamLogo';

/**
 * 시즌 종료 후 1차 스프링캠프 출국 연출
 * 1) 인천공항 출국 전광판 → 2) 활주로 이륙 → 3) 비행 경로 → 4) 캠프지 도착
 */
export type SpringCampDepartureLocation = '미국 애리조나' | '일본 오키나와' | '호주 멜버른' | '국내 제주·거제';

interface SpringCampDepartureAnimationProps {
  teamId: TeamId;
  season: number;
  location: SpringCampDepartureLocation;
  intensity: string;
  memberCount: number;
  onComplete: () => void;
}

type Phase = 'board' | 'takeoff' | 'flight' | 'arrival';

const DESTINATIONS: Record<
  SpringCampDepartureLocation,
  { code: string; city: string; flight: string; weather: string; mapX: number; mapY: number; transport: string }
> = {
  '미국 애리조나': { code: 'PHX', city: '애리조나 투손', flight: '약 13시간', weather: '맑음 24°C', mapX: 560, mapY: 70, transport: '전세기' },
  '일본 오키나와': { code: 'OKA', city: '오키나와 나하', flight: '약 2시간 20분', weather: '맑음 19°C', mapX: 250, mapY: 150, transport: '정기편' },
  '호주 멜버른': { code: 'MEL', city: '멜버른', flight: '약 10시간 30분', weather: '맑음 27°C', mapX: 330, mapY: 270, transport: '전세기' },
  '국내 제주·거제': { code: 'CJU', city: '제주 서귀포', flight: '약 1시간 10분', weather: '구름 9°C', mapX: 190, mapY: 118, transport: '정기편' },
};

const ICN = { x: 196, y: 84 };

const PHASE_MS: Record<Phase, number> = { board: 2600, takeoff: 2100, flight: 2600, arrival: 3000 };

const CLOUDS = [
  { top: '14%', w: 180, dur: '7s', delay: '0s', o: 0.85 },
  { top: '34%', w: 120, dur: '5.5s', delay: '0.8s', o: 0.6 },
  { top: '58%', w: 220, dur: '8s', delay: '0.3s', o: 0.7 },
  { top: '76%', w: 140, dur: '6s', delay: '1.4s', o: 0.5 },
];

export const SpringCampDepartureAnimation: React.FC<SpringCampDepartureAnimationProps> = ({
  teamId,
  season,
  location,
  intensity,
  memberCount,
  onComplete,
}) => {
  const reduceMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  );
  const [phase, setPhase] = useState<Phase>(reduceMotion ? 'arrival' : 'board');
  const team = KBO_TEAMS[teamId];
  const dest = DESTINATIONS[location] ?? DESTINATIONS['일본 오키나와'];
  const primary = team?.primaryColor ?? '#4f46e5';
  const flightNo = useMemo(() => `KE ${700 + ((teamId.charCodeAt(0) * 7 + season) % 90)}`, [teamId, season]);

  useEffect(() => {
    const order: Phase[] = ['board', 'takeoff', 'flight', 'arrival'];
    const idx = order.indexOf(phase);
    const t = window.setTimeout(
      () => (idx < order.length - 1 ? setPhase(order[idx + 1]) : onComplete()),
      reduceMotion ? 1800 : PHASE_MS[phase]
    );
    return () => window.clearTimeout(t);
  }, [phase, onComplete, reduceMotion]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') onComplete();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onComplete]);

  // 인천 → 목적지 곡선 경로
  const midX = (ICN.x + dest.mapX) / 2;
  const routeDist = Math.hypot(dest.mapX - ICN.x, dest.mapY - ICN.y);
  const midX2 = midX + (dest.mapY > ICN.y + 30 ? routeDist * 0.35 : 0);
  const midY = Math.min(ICN.y, dest.mapY) - Math.min(70, routeDist * 0.3);
  const routePath = `M ${ICN.x} ${ICN.y} Q ${midX2} ${midY} ${dest.mapX} ${dest.mapY}`;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/90 backdrop-blur-sm"
      role="dialog"
      aria-label={`${team?.name ?? ''} ${location} 스프링캠프 출국`}
    >
      <style>{`
        @keyframes scdFadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scdFlip { 0% { transform: rotateX(90deg); opacity: 0; } 60% { transform: rotateX(-12deg); opacity: 1; } 100% { transform: rotateX(0); opacity: 1; } }
        @keyframes scdBlink { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
        @keyframes scdTakeoff {
          0% { left: -22%; top: 74%; transform: rotate(0deg) scale(0.7); }
          40% { left: 30%; top: 68%; transform: rotate(-4deg) scale(0.9); }
          100% { left: 108%; top: -18%; transform: rotate(-24deg) scale(1.3); }
        }
        @keyframes scdRunway { from { background-position-x: 0; } to { background-position-x: -400px; } }
        @keyframes scdCloud { from { transform: translateX(110vw); } to { transform: translateX(-60vw); } }
        @keyframes scdDraw { from { stroke-dashoffset: 900; } to { stroke-dashoffset: 0; } }
        @keyframes scdSunrise { from { transform: translateY(40px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes scdStamp { 0% { transform: scale(2.4) rotate(-14deg); opacity: 0; } 70% { transform: scale(0.92) rotate(-8deg); opacity: 1; } 100% { transform: scale(1) rotate(-8deg); opacity: 1; } }
        @keyframes scdProgress { from { width: 0%; } to { width: 100%; } }
      `}</style>

      <div className="relative w-[min(720px,94vw)] h-[min(440px,80vh)] rounded-2xl overflow-hidden shadow-2xl border border-white/10">
        {/* 1) 출국 전광판 */}
        {phase === 'board' && (
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900 to-slate-950 flex flex-col items-center justify-center gap-5 px-6">
            <div className="flex items-center gap-3" style={{ animation: 'scdFadeUp 0.5s ease-out both' }}>
              <TeamLogo teamId={teamId} size="lg" />
              <div>
                <div className="text-[11px] font-bold tracking-[0.3em] text-amber-300">INCHEON INT'L AIRPORT · T2</div>
                <div className="text-xl font-black text-white">{season} {team?.shortName} 1차 스프링캠프 출국</div>
              </div>
            </div>
            <div
              className="w-full max-w-[560px] rounded-lg bg-black/80 border border-amber-500/30 font-mono text-amber-300 shadow-inner"
              style={{ perspective: '600px' }}
            >
              <div className="grid grid-cols-[1fr_1.4fr_1fr_1fr] gap-2 px-4 py-2 text-[10px] text-amber-500/70 border-b border-amber-500/20">
                <span>FLIGHT</span>
                <span>DESTINATION</span>
                <span>TIME</span>
                <span>STATUS</span>
              </div>
              <div className="grid grid-cols-[1fr_1.4fr_1fr_1fr] gap-2 px-4 py-3 text-sm sm:text-base font-bold">
                {[flightNo, `${dest.code} ${dest.city}`, dest.flight, '탑승 중'].map((txt, i) => (
                  <span
                    key={i}
                    className={i === 3 ? 'text-emerald-400' : ''}
                    style={{
                      animation: `scdFlip 0.45s ease-out ${0.25 + i * 0.18}s both${i === 3 ? ', scdBlink 0.8s ease-in-out 1.2s infinite' : ''}`,
                      display: 'inline-block',
                      transformOrigin: 'center top',
                    }}
                  >
                    {txt}
                  </span>
                ))}
              </div>
            </div>
            <div
              className="flex items-center gap-2 text-sm text-slate-300"
              style={{ animation: 'scdFadeUp 0.5s ease-out 0.9s both' }}
            >
              <Users className="w-4 h-4" />
              캠프 참가 선수단 {memberCount}명 · {intensity} 훈련 프로그램
            </div>
          </div>
        )}

        {/* 2) 이륙 */}
        {phase === 'takeoff' && (
          <div className="absolute inset-0 bg-gradient-to-b from-sky-500 via-sky-300 to-orange-100 overflow-hidden">
            {CLOUDS.map((c, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-white blur-[2px]"
                style={{
                  top: c.top,
                  width: c.w,
                  height: c.w * 0.32,
                  opacity: c.o,
                  animation: `scdCloud ${c.dur} linear ${c.delay} infinite`,
                }}
              />
            ))}
            <div
              className="absolute bottom-0 left-0 right-0 h-16 bg-slate-700"
              style={{
                backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 60px, #f8fafc 60px 120px)',
                backgroundSize: '400px 4px',
                backgroundRepeat: 'repeat-x',
                backgroundPositionY: 'center',
                animation: 'scdRunway 0.6s linear infinite',
              }}
            />
            <div className="absolute inset-0">
              <div className="absolute" style={{ animation: 'scdTakeoff 2.1s cubic-bezier(.45,.05,.55,.95) both' }}>
                <div className="relative">
                  <Plane className="w-28 h-28 text-white drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)] rotate-45" fill="white" strokeWidth={1.2} />
                  <div
                    className="absolute left-[38%] top-[44%] w-7 h-7 rounded-full border-2 border-white overflow-hidden flex items-center justify-center"
                    style={{ background: primary }}
                  >
                    <TeamLogo teamId={teamId} size="xs" bare />
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute top-5 left-6 flex items-center gap-2 text-white font-black text-lg drop-shadow">
              <PlaneTakeoff className="w-5 h-5" /> {flightNo} 이륙
            </div>
          </div>
        )}

        {/* 3) 비행 경로 */}
        {phase === 'flight' && (
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-slate-900 to-sky-950">
            <svg viewBox="0 0 640 320" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
              {/* 단순화한 지도 실루엣 */}
              <g fill="#1e3a5f" opacity="0.85">
                <path d="M120 40 Q160 20 190 50 L200 96 Q186 110 176 96 L168 70 Q140 60 120 40 Z" />
                <path d="M205 60 Q240 40 290 70 Q300 100 270 120 Q240 110 225 90 Z" />
                <path d="M248 145 l6 -3 l3 6 l-5 3 Z" />
                <path d="M260 220 Q330 200 390 230 Q400 290 340 300 Q280 300 260 260 Z" />
                <path d="M500 30 Q580 10 630 50 L630 130 Q590 120 560 100 Q520 90 500 60 Z" />
              </g>
              <path d={routePath} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="2" />
              <path
                d={routePath}
                fill="none"
                stroke={primary}
                strokeWidth="3"
                strokeDasharray="900"
                strokeLinecap="round"
                style={{ animation: 'scdDraw 2.2s ease-in-out both', filter: `drop-shadow(0 0 6px ${primary})` }}
              />
              <circle cx={ICN.x} cy={ICN.y} r="5" fill="#fbbf24" />
              <text x={ICN.x - 14} y={ICN.y + 20} fill="#fde68a" fontSize="12" fontWeight="700">
                ICN 인천
              </text>
              <circle cx={dest.mapX} cy={dest.mapY} r="5" fill="#34d399" />
              <circle cx={dest.mapX} cy={dest.mapY} r="5" fill="none" stroke="#34d399" strokeWidth="2">
                <animate attributeName="r" from="5" to="22" dur="1.2s" begin="1.6s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.9" to="0" dur="1.2s" begin="1.6s" repeatCount="indefinite" />
              </circle>
              <text
                x={dest.mapX + (dest.mapX > 520 ? -84 : 10)}
                y={dest.mapY + 20}
                fill="#a7f3d0"
                fontSize="12"
                fontWeight="700"
              >
                {dest.code} {dest.city}
              </text>
              <g>
                <animateMotion dur="2.2s" fill="freeze" rotate="auto" path={routePath} />
                <path d="M-10 -3 L6 0 L-10 3 L-7 0 Z M-4 -9 L1 0 L-4 9 Z" fill="#ffffff" />
              </g>
            </svg>
            <div className="absolute top-5 left-6 text-white">
              <div className="flex items-center gap-2 font-black text-lg">
                <Plane className="w-5 h-5" /> {flightNo} · {dest.transport}
              </div>
              <div className="text-xs text-slate-300 mt-1">
                인천 → {dest.city} · 비행 {dest.flight}
              </div>
            </div>
          </div>
        )}

        {/* 4) 도착 */}
        {phase === 'arrival' && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center"
            style={{ background: `linear-gradient(180deg, #0ea5e9 0%, #fbbf24 70%, ${primary} 140%)` }}
          >
            <div
              className="absolute top-8 right-10 text-yellow-100"
              style={{ animation: 'scdSunrise 0.9s ease-out both' }}
            >
              <Sun className="w-14 h-14" />
            </div>
            <div style={{ animation: 'scdFadeUp 0.5s ease-out both' }} className="flex items-center gap-3">
              <div className="rounded-full bg-white/90 p-2 shadow-lg">
                <TeamLogo teamId={teamId} size="lg" />
              </div>
            </div>
            <div style={{ animation: 'scdFadeUp 0.5s ease-out 0.2s both' }}>
              <div className="flex items-center justify-center gap-1.5 text-white/90 text-sm font-bold drop-shadow">
                <PlaneLanding className="w-4 h-4" /> {dest.code} 도착 · {dest.weather}
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)] mt-1">
                {team?.name} {season} 스프링캠프
              </div>
              <div className="flex items-center justify-center gap-1 text-white font-bold mt-1 drop-shadow">
                <MapPin className="w-4 h-4" /> {location}
              </div>
            </div>
            <div
              className="px-4 py-1.5 rounded-md border-[3px] border-white text-white font-black text-lg tracking-widest"
              style={{ animation: 'scdStamp 0.55s cubic-bezier(.2,.8,.3,1.2) 0.6s both', background: `${primary}cc` }}
            >
              캠프 시작 · {intensity}
            </div>
          </div>
        )}

        {/* 진행 바 · 건너뛰기 */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
          <div
            key={phase}
            className="h-full"
            style={{ background: primary, animation: `scdProgress ${reduceMotion ? 1800 : PHASE_MS[phase]}ms linear both` }}
          />
        </div>
        <button
          type="button"
          onClick={onComplete}
          className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/40 hover:bg-black/60 text-white text-xs font-bold cursor-pointer"
        >
          <FastForward className="w-3.5 h-3.5" /> 건너뛰기
        </button>
      </div>
    </div>
  );
};

export default SpringCampDepartureAnimation;
