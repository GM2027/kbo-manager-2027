import React, { useMemo } from 'react';
import { Plane } from 'lucide-react';
import type { TeamId } from '../types/kbo';
import type { ChampionshipClubTheme } from '../engine/championshipCinematicEngine';
import { TeamLogo } from './TeamLogo';
import { CineImage, CineMapBase, CineMapMarker, SpringCampCineFrame, type CineSoundCue } from './SpringCampCineFrame';
import {
  anim,
  buildFlightPath,
  campArrivalAssetKey,
  cineAsset,
  FIRST_CAMP_PLACES,
  fitMapViewBox,
  ICN_PLACE,
  MAP_H,
  MAP_W,
  projectLonLat,
  sceneStyle,
  pickDarkTeamColor,
  screenAspect,
} from './springCampCinematicShared';

/**
 * 시즌 종료 후 1차 스프링캠프 출국 시네마틱 (약 12초 · 5개 장면)
 * 01 새로운 시즌의 시작 → 02 선수단 출국 → 03 비행 경로 → 04 캠프지 도착 → 05 공식 타이틀
 * - 표시 정보는 모두 실제 게임 상태(시즌·구단·감독·캠프지·참가 인원·훈련 프로그램)에서 전달받음
 */
export type SpringCampDepartureLocation = '미국 애리조나' | '일본 오키나와' | '호주 멜버른' | '국내 제주·거제';

export interface SpringCampDepartureAnimationProps {
  teamId: TeamId;
  teamName: string;
  season: number;
  location: SpringCampDepartureLocation;
  intensity: string;
  focusLabel: string;
  memberCount: number;
  invitedProspectCount: number;
  managerName: string | null;
  /** 직전 시즌 성적 기반 출국 헤드라인 (예: 디펜딩 챔피언 · 2연패 도전) */
  storyline?: { tag: string; headline: string } | null;
  theme: ChampionshipClubTheme;
  lite: boolean;
  onComplete: () => void;
}

// 장면 타임라인 (ms)
const S1: [number, number] = [0, 2300];
const S2: [number, number] = [2100, 4900];
const S3: [number, number] = [4700, 7700];
const S4: [number, number] = [7500, 10000];
const S5: [number, number] = [9800, 12400];
const TOTAL = 12400;

export const SpringCampDepartureAnimation: React.FC<SpringCampDepartureAnimationProps> = ({
  teamId,
  teamName,
  season,
  location,
  intensity,
  focusLabel,
  memberCount,
  invitedProspectCount,
  managerName,
  storyline,
  theme,
  lite,
  onComplete,
}) => {
  const dest = FIRST_CAMP_PLACES[location] ?? FIRST_CAMP_PLACES['일본 오키나와'];
  const arrivalKey = campArrivalAssetKey(location);
  const primary = theme.primaryHex;
  const secondary = pickDarkTeamColor(theme.secondaryHex, theme.primaryHex);
  const accent = theme.accentHex;
  const glow = theme.glowRgb;
  const fallbackBg = `linear-gradient(135deg, ${secondary} 0%, ${primary} 120%)`;

  const map = useMemo(() => {
    const viewBox = fitMapViewBox(ICN_PLACE, dest, 340, screenAspect());
    const [vx, vy, vw, vh] = viewBox.split(' ').map(Number);
    const a = projectLonLat(ICN_PLACE.lon, ICN_PLACE.lat);
    const b = projectLonLat(dest.lon, dest.lat);
    // preserveAspectRatio="meet" 기준 화면 내 목적지 위치(%) → 지도 확대 원점
    const W = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const H = typeof window !== 'undefined' ? window.innerHeight : 720;
    const scale = Math.min(W / vw, H / vh);
    const offX = (W - vw * scale) / 2;
    const offY = (H - vh * scale) / 2;
    return {
      viewBox,
      path: buildFlightPath(ICN_PLACE, dest),
      a,
      b,
      originX: ((offX + (b.x - vx) * scale) / W) * 100,
      originY: ((offY + (b.y - vy) * scale) / H) * 100,
      unit: vw / 1000,
    };
  }, [dest]);

  const s3Delay = S3[0];
  const routeDur = 1900;

  const images = useMemo(
    () => [cineAsset('departuresWalk'), cineAsset('runway'), cineAsset('clouds'), cineAsset(arrivalKey), cineAsset('stadium')],
    [arrivalKey]
  );
  // 장면별 효과음: 새 시즌 → 공항 안내 차임 → 이륙 엔진음 → 전환 스윕 → 타이틀 임팩트
  const cues = useMemo<CineSoundCue[]>(
    () => [
      { atMs: 0, sound: 'season_transition' },
      { atMs: S2[0] + 150, sound: 'cine_airport_chime', volume: 0.8 },
      { atMs: S2[0] + 1250, sound: 'cine_jet_takeoff' },
      { atMs: S3[0] - 100, sound: 'cine_whoosh', volume: 0.9 },
      { atMs: S4[0] - 100, sound: 'cine_whoosh', volume: 0.7 },
      { atMs: S5[0] + 400, sound: 'cine_title_hit' },
    ],
    []
  );

  return (
    <SpringCampCineFrame
      durationMs={TOTAL}
      onComplete={onComplete}
      lite={lite}
      label={`${teamName} ${season} 스프링캠프 출국`}
      cues={cues}
      images={images}
      accentHex={accent}
    >
      {/* ── SCENE 01 · 새로운 시즌의 시작 ─────────────────────────── */}
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden" style={sceneStyle(...S1)}>
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse at 50% 55%, rgba(${glow},0.55) 0%, ${secondary} 55%, #000 100%)`,
            ...anim('cineFadeIn', 1200, 0, 'ease-out'),
          }}
        />
        <div
          className="cine-move absolute w-[70vmin] h-[70vmin] rounded-full"
          style={{ background: `radial-gradient(circle, rgba(${glow},0.45) 0%, transparent 65%)`, animation: 'cineGlowPulse 2.2s ease-in-out infinite' }}
        />
        <div
          className="cine-sweep pointer-events-none absolute inset-y-0 left-0 w-[28%] bg-gradient-to-r from-transparent via-white/25 to-transparent"
          style={anim('cineLightSweep', 1400, 700, 'ease-in-out')}
        />
        <div className="relative flex flex-col items-center text-center px-6">
          <div style={anim('cineLogoIn', 900, 250)} className="drop-shadow-[0_10px_40px_rgba(0,0,0,0.6)]">
            <div className="scale-[1.5] sm:scale-[2] my-4 sm:my-8"><TeamLogo teamId={teamId} size="xl" bare /></div>
          </div>
          <div
            className="mt-5 font-black text-white text-[clamp(28px,6vw,64px)] leading-none"
            style={{ ...anim('cineTitleGrow', 1300, 550), textShadow: `0 0 30px rgba(${glow},0.65)` }}
          >
            A NEW SEASON
          </div>
          <div className="mt-3 text-white/85 font-bold text-[clamp(14px,2.4vw,22px)] tracking-[0.12em]" style={anim('cineFadeUp', 700, 1100)}>
            {season} · 새로운 시즌, 새로운 도전
          </div>
        </div>
      </div>

      {/* ── SCENE 02 · 선수단 출국 ────────────────────────────────── */}
      <div className="absolute inset-0 overflow-hidden" style={sceneStyle(...S2)}>
        <div className="absolute inset-0" style={sceneStyle(S2[0], S2[0] + 1700)}>
          <CineImage src={cineAsset('departuresWalk')} fallback={fallbackBg} className="cine-move" style={anim('cineKenBurnsIn', 1800, S2[0], 'linear')} />
        </div>
        <div className="absolute inset-0" style={sceneStyle(S2[0] + 1300, S2[1], true)}>
          <CineImage src={cineAsset('runway')} fallback={fallbackBg} className="cine-move" style={anim('cineParallaxFar', 1600, S2[0] + 1300, 'linear')} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/40" />
        <div className="absolute left-[5%] top-[calc(5vh+58px)] sm:top-[calc(5vh+28px)]" style={anim('cineFadeUp', 600, S2[0] + 300)}>
          <div className="text-[11px] sm:text-xs font-black tracking-[0.35em] text-white/80">SPRING CAMP DEPARTURE</div>
          <div className="text-white font-black text-[clamp(22px,4.2vw,46px)] leading-tight drop-shadow-lg">선수단, 스프링캠프 출국</div>
        </div>
        <div className="absolute left-0 right-0 bottom-[calc(5vh+18px)] px-[4%]">
          <div className="flex items-stretch overflow-hidden rounded-sm shadow-2xl" style={anim('cineTickerIn', 650, S2[0] + 450)}>
            <div className="px-3 sm:px-4 flex flex-col justify-center font-black text-white text-xs sm:text-sm tracking-widest text-center leading-tight" style={{ background: primary }}>
              <span>속보</span>
              {storyline?.tag && <span className="text-[9px] sm:text-[10px] tracking-normal opacity-90 whitespace-nowrap">{storyline.tag}</span>}
            </div>
            <div className="flex-1 bg-white/95 text-slate-900 px-3 sm:px-4 py-2 sm:py-2.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
              <span className="font-black text-sm sm:text-base">
                {teamName} {season} 스프링캠프 출국{storyline?.headline ? ` · ${storyline.headline}` : ''}
              </span>
              <span className="text-xs sm:text-sm font-bold text-slate-600">
                {ICN_PLACE.code} 인천국제공항 → {dest.code} {dest.country} {dest.city}
              </span>
            </div>
            <div className="hidden sm:flex items-center px-4 text-white text-xs font-bold" style={{ background: secondary }}>
              선수단 {memberCount}명
            </div>
          </div>
          <div className="h-[3px] origin-left mt-1" style={{ background: accent, ...anim('cineBarIn', 900, S2[0] + 800) }} />
        </div>
      </div>

      {/* ── SCENE 03 · 비행 경로 ──────────────────────────────────── */}
      <div className="absolute inset-0 overflow-hidden bg-[#06101f]" style={sceneStyle(...S3)}>
        <div className="absolute inset-0 opacity-25">
          <CineImage src={cineAsset('clouds')} fallback="#06101f" className="cine-move" style={anim('cineKenBurnsOut', 3000, s3Delay, 'linear')} />
        </div>
        <div
          className="cine-move absolute inset-0"
          style={{
            transformOrigin: `${map.originX}% ${map.originY}%`,
            animation: `cineMapZoom 1300ms cubic-bezier(.5,0,.3,1) ${s3Delay + routeDur}ms both`,
            willChange: 'transform',
          }}
        >
          <svg viewBox={map.viewBox} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full">
            <defs>
              <mask id="scdRouteMask" maskUnits="userSpaceOnUse" x="0" y="0" width={MAP_W} height={MAP_H}>
                <path
                  d={map.path}
                  fill="none"
                  stroke="#fff"
                  strokeWidth={8 * map.unit}
                  pathLength={1}
                  strokeDasharray="1"
                  style={{ animation: `cineRouteDraw ${routeDur}ms cubic-bezier(.45,0,.3,1) ${s3Delay + 200}ms both` }}
                />
              </mask>
            </defs>
            <g opacity={0.92}>
              <CineMapBase idPrefix="scd" unit={map.unit} koreaColor={primary} avoid={[map.a, map.b]} />
            </g>
            <path d={map.path} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={2 * map.unit} />
            <g mask="url(#scdRouteMask)">
              <path d={map.path} fill="none" stroke={accent} strokeOpacity={0.35} strokeWidth={7 * map.unit} strokeLinecap="round" />
              <path
                d={map.path}
                fill="none"
                stroke={accent}
                strokeWidth={3 * map.unit}
                strokeDasharray={`${7 * map.unit} ${6 * map.unit}`}
                strokeLinecap="round"
              />
            </g>
            <CineMapMarker x={map.a.x} y={map.a.y} unit={map.unit} color="#fbbf24" label="ICN 인천" labelSide="left" />
            <CineMapMarker
              x={map.b.x}
              y={map.b.y}
              unit={map.unit}
              color="#34d399"
              label={`${dest.code} ${dest.city}`}
              labelSide={map.b.x > map.a.x ? 'left' : 'right'}
              labelBelow
              pingDelayMs={s3Delay + 200 + routeDur - 150}
            />
            <g>
              <animateMotion
                dur={`${routeDur}ms`}
                begin={`${(s3Delay + 200) / 1000}s`}
                fill="freeze"
                rotate="auto"
                path={map.path}
                keyPoints="0;1"
                keyTimes="0;1"
                calcMode="spline"
                keySplines="0.45 0 0.3 1"
              />
              <path
                transform={`scale(${map.unit * 1.3})`}
                d="M-12 -2.6 L8 -1.2 L12 0 L8 1.2 L-12 2.6 Z M-2 -1.5 L-7 -11 L-3.5 -11 L5 -1.5 Z M-2 1.5 L-7 11 L-3.5 11 L5 1.5 Z M-11 -1 L-14 -5 L-12 -5 L-8 -1 Z M-11 1 L-14 5 L-12 5 L-8 1 Z"
                fill="#fff"
                stroke="rgba(0,0,0,0.4)"
                strokeWidth={0.6}
              />
            </g>
          </svg>
        </div>
        <div className="absolute left-[5%] top-[calc(5vh+58px)] sm:top-[calc(5vh+28px)] text-white" style={anim('cineFadeUp', 600, s3Delay + 200)}>
          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-black tracking-[0.3em] text-white/70">
            <Plane className="w-3.5 h-3.5" /> FLIGHT ROUTE
          </div>
          <div className="font-black text-[clamp(18px,3vw,32px)]">인천 → {dest.city}</div>
          {dest.flight && <div className="text-white/70 text-xs sm:text-sm font-bold">비행 {dest.flight}</div>}
        </div>
        <div className="absolute right-[5%] bottom-[calc(5vh+24px)] text-right" style={anim('cineFadeUp', 700, s3Delay + routeDur)}>
          <div className="text-[11px] sm:text-xs font-black tracking-[0.3em]" style={{ color: accent }}>
            DESTINATION · {dest.code}
          </div>
          <div className="text-white font-black text-[clamp(26px,5vw,56px)] leading-none drop-shadow-lg">{dest.city}</div>
          <div className="text-white/80 font-bold text-sm sm:text-lg mt-1">{dest.country}</div>
        </div>
      </div>

      {/* ── SCENE 04 · 스프링캠프 도착 ────────────────────────────── */}
      <div className="absolute inset-0 overflow-hidden" style={sceneStyle(...S4)}>
        <CineImage src={cineAsset(arrivalKey)} fallback={fallbackBg} className="cine-move" style={anim('cineKenBurnsIn', 2600, S4[0], 'linear')} />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent" />
        <div className="absolute left-[5%] right-[5%] sm:right-auto top-1/2 -translate-y-1/2 sm:max-w-[480px]">
          <div className="text-[11px] sm:text-xs font-black tracking-[0.35em]" style={{ color: accent, ...anim('cineFadeUp', 500, S4[0] + 250) }}>
            ARRIVAL · {dest.code} · {dest.weather}
          </div>
          <div className="text-white font-black text-[clamp(24px,4.4vw,48px)] leading-tight" style={anim('cineFadeUp', 600, S4[0] + 350)}>
            {location} 캠프 도착
          </div>
          <div
            className="cine-blur mt-4 rounded-lg border border-white/15 bg-black/55 sm:backdrop-blur-sm overflow-hidden"
            style={anim('cineFadeUp', 600, S4[0] + 600)}
          >
            <div className="h-[3px] origin-left" style={{ background: primary, ...anim('cineBarIn', 700, S4[0] + 800) }} />
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 px-4 py-3 text-xs sm:text-sm">
              {[
                ['캠프 지역', `${dest.country} ${dest.city}`],
                ['감독', managerName ? `${managerName} 감독` : '감독 공석 (대행 체제)'],
                ['참가 선수', `${memberCount}명${invitedProspectCount > 0 ? ` (초청 유망주 ${invitedProspectCount}명 포함)` : ''}`],
                ['캠프 기간', `${season}년 1~3월 스프링캠프 일정 · 1차 캠프`],
                ['훈련 목표', `${focusLabel} · ${intensity}`],
              ].map(([k, v], i) => (
                <React.Fragment key={k}>
                  <dt className="text-white/55 font-bold whitespace-nowrap" style={anim('cineFadeIn', 400, S4[0] + 850 + i * 120)}>
                    {k}
                  </dt>
                  <dd className="text-white font-extrabold" style={anim('cineFadeIn', 400, S4[0] + 850 + i * 120)}>
                    {v}
                  </dd>
                </React.Fragment>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* ── SCENE 05 · 공식 스프링캠프 타이틀 ───────────────────────── */}
      <div className="absolute inset-0 overflow-hidden flex items-center justify-center" style={sceneStyle(S5[0], S5[1], true)}>
        <CineImage src={cineAsset('stadium')} fallback={fallbackBg} className="cine-move" style={anim('cineKenBurnsOut', 2700, S5[0], 'linear')} />
        <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.35) 0%, ${secondary}cc 72%, ${secondary} 100%)` }} />
        <div className="absolute inset-0 mix-blend-soft-light" style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(${glow},0.8) 0%, transparent 60%)` }} />
        <div
          className="cine-sweep pointer-events-none absolute inset-y-0 left-0 w-[24%] bg-gradient-to-r from-transparent via-white/30 to-transparent"
          style={anim('cineLightSweep', 1500, S5[0] + 700, 'ease-in-out')}
        />
        <div className="relative flex flex-col items-center text-center px-6">
          <div className="drop-shadow-[0_12px_36px_rgba(0,0,0,0.65)]" style={anim('cineLogoIn', 800, S5[0] + 150)}>
            <div className="scale-[1.5] sm:scale-[2] my-4 sm:my-8"><TeamLogo teamId={teamId} size="xl" bare /></div>
          </div>
          <div
            className="mt-4 font-black text-white text-[clamp(30px,7vw,80px)] leading-none"
            style={{
              ...anim('cineTitleGrow', 1200, S5[0] + 450),
              textShadow: `0 1px 0 ${accent}, 0 2px 0 ${primary}, 0 3px 0 ${primary}, 0 4px 0 ${secondary}, 0 10px 24px rgba(0,0,0,0.6), 0 0 40px rgba(${glow},0.55)`,
            }}
          >
            {season} SPRING CAMP
          </div>
          <div className="mt-3 text-white font-black text-[clamp(18px,3.2vw,34px)]" style={anim('cineFadeUp', 700, S5[0] + 1000)}>
            {teamName}
          </div>
          <div className="mt-2 text-white/85 font-bold text-[clamp(13px,2vw,20px)] tracking-[0.18em]" style={anim('cineFadeUp', 700, S5[0] + 1300)}>
            더 높은 곳을 향한 새로운 시작
          </div>
          <div
            className="mt-4 h-[3px] w-[min(360px,60vw)] origin-center"
            style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)`, ...anim('cineBarIn', 900, S5[0] + 1200) }}
          />
        </div>
      </div>
    </SpringCampCineFrame>
  );
};

export default SpringCampDepartureAnimation;
