import React, { useMemo } from 'react';
import { MapPin, Plane, Trophy } from 'lucide-react';
import { KBO_TEAMS } from '../data/kboTeams';
import type { SpringCampMvpEntry, SpringCampPracticeMatch, TeamId } from '../types/kbo';
import type { ChampionshipClubTheme } from '../engine/championshipCinematicEngine';
import { TeamLogo } from './TeamLogo';
import { CineImage, SpringCampCineFrame } from './SpringCampCineFrame';
import {
  anim,
  buildFlightPath,
  cineAsset,
  FIRST_CAMP_PLACES,
  fitMapViewBox,
  ICN_PLACE,
  MAP_H,
  MAP_KOREA_PATH,
  MAP_LAND_PATHS,
  MAP_W,
  projectLonLat,
  SECOND_CAMP_PLACES,
  type CampPlace,
  sceneStyle,
  pickDarkTeamColor,
} from './springCampCinematicShared';

/**
 * 스프링캠프 진행 단계별 짧은 연출
 * - 2차 캠프 이동(4초) · 연습경기 오프닝 VS(3초) · 캠프 종료 결산(5초) · 선수단 귀국(4초)
 * - 게임에 존재하는 단계(2차 실전캠프 · 연습경기 · 2차 캠프 완료)에만 연결
 */
export type SpringCampEventCinematicSpec =
  | { kind: 'secondCampMove'; fromLocation: string; toLocation: string; matchTypeLabel?: string }
  | { kind: 'matchOpening'; match: SpringCampPracticeMatch }
  | {
      kind: 'campEnd';
      wins: number;
      losses: number;
      draws: number;
      pitcherMvp?: SpringCampMvpEntry | null;
      batterMvp?: SpringCampMvpEntry | null;
      firstLocation: string;
      secondLocation?: string | null;
    }
  | { kind: 'returnHome'; fromLocation: string };

interface SpringCampEventCinematicProps {
  spec: SpringCampEventCinematicSpec;
  teamId: TeamId;
  teamName: string;
  season: number;
  theme: ChampionshipClubTheme;
  lite: boolean;
  onComplete: () => void;
}

const DURATION: Record<SpringCampEventCinematicSpec['kind'], number> = {
  secondCampMove: 4000,
  matchOpening: 3000,
  campEnd: 5000,
  returnHome: 4000,
};

function placeOf(location: string): CampPlace {
  return SECOND_CAMP_PLACES[location] ?? FIRST_CAMP_PLACES[location] ?? ICN_PLACE;
}

/** 지도 + 곡선 경로 + 비행기 (2차 캠프 이동 · 귀국 공용) */
const RouteMap: React.FC<{ from: CampPlace; to: CampPlace; color: string; accent: string; startMs: number; durMs: number }> = ({
  from,
  to,
  color,
  accent,
  startMs,
  durMs,
}) => {
  const m = useMemo(() => {
    const viewBox = fitMapViewBox(from, to, 300);
    const vw = Number(viewBox.split(' ')[2]);
    return { viewBox, unit: vw / 1000, path: buildFlightPath(from, to), a: projectLonLat(from.lon, from.lat), b: projectLonLat(to.lon, to.lat) };
  }, [from, to]);
  const maskId = `sceMask-${from.code}-${to.code}`;
  return (
    <svg viewBox={m.viewBox} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full">
      <defs>
        <radialGradient id="sceOcean" cx="50%" cy="45%" r="75%">
          <stop offset="0%" stopColor="#0d2a4a" />
          <stop offset="100%" stopColor="#040b16" />
        </radialGradient>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={MAP_W} height={MAP_H}>
          <path
            d={m.path}
            fill="none"
            stroke="#fff"
            strokeWidth={8 * m.unit}
            pathLength={1}
            strokeDasharray="1"
            style={{ animation: `cineRouteDraw ${durMs}ms cubic-bezier(.45,0,.3,1) ${startMs}ms both` }}
          />
        </mask>
      </defs>
      <rect x="0" y="0" width={MAP_W} height={MAP_H} fill="url(#sceOcean)" />
      <g fill="#173a5e" stroke="rgba(125,180,235,0.35)" strokeWidth={0.8 * m.unit}>
        {MAP_LAND_PATHS.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <path d={MAP_KOREA_PATH} fill={color} fillOpacity={0.85} stroke="#fff" strokeWidth={0.8 * m.unit} />
      <path d={m.path} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={2 * m.unit} />
      <g mask={`url(#${maskId})`}>
        <path d={m.path} fill="none" stroke={accent} strokeWidth={3 * m.unit} strokeDasharray={`${7 * m.unit} ${6 * m.unit}`} strokeLinecap="round" />
      </g>
      <circle cx={m.a.x} cy={m.a.y} r={5 * m.unit} fill="#fbbf24" stroke="#fff" strokeWidth={1.2 * m.unit} />
      <circle cx={m.b.x} cy={m.b.y} r={5.5 * m.unit} fill="#34d399" stroke="#fff" strokeWidth={1.2 * m.unit} />
      <g>
        <animateMotion dur={`${durMs}ms`} begin={`${startMs / 1000}s`} fill="freeze" rotate="auto" path={m.path} calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines="0.45 0 0.3 1" />
        <path
          transform={`scale(${m.unit * 1.3})`}
          d="M-12 -2.6 L8 -1.2 L12 0 L8 1.2 L-12 2.6 Z M-2 -1.5 L-7 -11 L-3.5 -11 L5 -1.5 Z M-2 1.5 L-7 11 L-3.5 11 L5 1.5 Z M-11 -1 L-14 -5 L-12 -5 L-8 -1 Z M-11 1 L-14 5 L-12 5 L-8 1 Z"
          fill="#fff"
        />
      </g>
    </svg>
  );
};

/** NPB 등 로고 미보유 상대용 이니셜 배지 */
const OpponentBadge: React.FC<{ label: string }> = ({ label }) => (
  <div className="w-[clamp(72px,14vw,128px)] h-[clamp(72px,14vw,128px)] rounded-full bg-white/10 border-2 border-white/40 flex items-center justify-center text-white font-black text-[clamp(14px,2.4vw,22px)] text-center px-2 leading-tight">
    {label}
  </div>
);

export const SpringCampEventCinematic: React.FC<SpringCampEventCinematicProps> = ({ spec, teamId, teamName, season, theme, lite, onComplete }) => {
  const duration = DURATION[spec.kind];
  const primary = theme.primaryHex;
  const secondary = pickDarkTeamColor(theme.secondaryHex, theme.primaryHex);
  const accent = theme.accentHex;
  const glow = theme.glowRgb;
  const fallbackBg = `linear-gradient(135deg, ${secondary} 0%, ${primary} 120%)`;

  let label = '';
  let body: React.ReactNode = null;

  if (spec.kind === 'secondCampMove') {
    const from = placeOf(spec.fromLocation);
    const to = placeOf(spec.toLocation);
    label = `${teamName} 2차 캠프 이동`;
    body = (
      <div className="absolute inset-0 bg-[#06101f]" style={sceneStyle(0, duration, true)}>
        <RouteMap from={from} to={to} color={primary} accent={accent} startMs={300} durMs={2200} />
        <div className="absolute left-[5%] top-[calc(5vh+28px)] text-white" style={anim('cineFadeUp', 600, 150)}>
          <div className="text-[11px] sm:text-xs font-black tracking-[0.35em]" style={{ color: accent }}>
            SECOND CAMP · TRANSFER
          </div>
          <div className="font-black text-[clamp(22px,4vw,44px)] leading-tight">2차 실전캠프 이동</div>
          <div className="text-white/75 font-bold text-xs sm:text-sm">
            {from.city} → {to.city}
          </div>
        </div>
        <div className="absolute right-[5%] bottom-[calc(5vh+24px)] text-right" style={anim('cineFadeUp', 700, 2300)}>
          <div className="flex items-center justify-end gap-1.5 text-white/80 text-xs sm:text-sm font-bold">
            <MapPin className="w-4 h-4" /> {to.country}
          </div>
          <div className="text-white font-black text-[clamp(24px,4.6vw,52px)] leading-none drop-shadow-lg">{spec.toLocation}</div>
          {spec.matchTypeLabel && <div className="text-white/75 text-xs sm:text-sm font-bold mt-1">{spec.matchTypeLabel}</div>}
        </div>
      </div>
    );
  } else if (spec.kind === 'matchOpening') {
    const mt = spec.match;
    const oppTeam = mt.opponentTeamId && KBO_TEAMS[mt.opponentTeamId] ? mt.opponentTeamId : null;
    const isIntraSquad = mt.kind === '자체 청백전';
    const oppTheme = oppTeam ? KBO_TEAMS[oppTeam] : null;
    const starter = mt.report?.pitchers?.[0]?.name ?? null;
    const stadium = mt.report?.stadiumLabel ?? null;
    label = `${mt.kind} 오프닝`;
    body = (
      <div className="absolute inset-0 overflow-hidden" style={sceneStyle(0, duration, true)}>
        <CineImage src={cineAsset('stadium')} fallback={fallbackBg} className="cine-move" style={anim('cineKenBurnsIn', duration, 0, 'linear')} />
        <div className="absolute inset-0 bg-black/55" />
        <div className="cine-move absolute inset-y-0 left-0 w-1/2 origin-left" style={{ background: `linear-gradient(90deg, ${primary}e6, transparent)`, ...anim('cineBarIn', 600, 0) }} />
        <div
          className="cine-move absolute inset-y-0 right-0 w-1/2 origin-right"
          style={{ background: `linear-gradient(270deg, ${oppTheme?.primaryColor ?? (isIntraSquad ? '#e2e8f0' : '#334155')}e6, transparent)`, ...anim('cineBarIn', 600, 0) }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4">
          <div className="text-[11px] sm:text-xs font-black tracking-[0.35em] text-white/85" style={anim('cineFadeUp', 500, 100)}>
            {mt.kind.toUpperCase()} · {mt.matchNo}차전
          </div>
          <div className="flex items-center justify-center gap-[clamp(16px,5vw,72px)] w-full">
            <div className="flex flex-col items-center gap-2" style={anim('cineVsLeft', 600, 150)}>
              <div className="scale-[1.35] sm:scale-[1.8] my-3 sm:my-6"><TeamLogo teamId={teamId} size="xl" bare /></div>
              <div className="text-white font-black text-sm sm:text-lg">{isIntraSquad ? `${teamName} 청팀` : teamName}</div>
            </div>
            <div
              className="font-black italic text-white text-[clamp(40px,9vw,96px)] leading-none"
              style={{ ...anim('cineVsSlam', 550, 650), textShadow: `0 0 28px rgba(${glow},0.8), 0 4px 0 ${secondary}` }}
            >
              VS
            </div>
            <div className="flex flex-col items-center gap-2" style={anim('cineVsRight', 600, 150)}>
              {isIntraSquad || oppTeam ? <div className="scale-[1.35] sm:scale-[1.8] my-3 sm:my-6"><TeamLogo teamId={isIntraSquad ? teamId : (oppTeam as TeamId)} size="xl" bare /></div> : <OpponentBadge label={mt.opponentLabel} />}
              <div className="text-white font-black text-sm sm:text-lg text-center max-w-[40vw]">
                {isIntraSquad ? `${teamName} 백팀` : oppTeam ? KBO_TEAMS[oppTeam].name : mt.opponentLabel}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-white/85 text-xs sm:text-sm font-bold" style={anim('cineFadeUp', 500, 1100)}>
            <span>{mt.date}</span>
            {stadium && <span>· {stadium}</span>}
            {starter && <span>· 선발 {starter}</span>}
          </div>
        </div>
      </div>
    );
  } else if (spec.kind === 'campEnd') {
    label = `${teamName} 스프링캠프 결산`;
    const items: { k: string; v: string }[] = [
      { k: '캠프 일정', v: [spec.firstLocation, spec.secondLocation].filter(Boolean).join(' → ') },
      { k: '실전 성적', v: `${spec.wins}승 ${spec.losses}패${spec.draws > 0 ? ` ${spec.draws}무` : ''}` },
      ...(spec.pitcherMvp ? [{ k: '투수 MVP', v: `${spec.pitcherMvp.playerName} · ${spec.pitcherMvp.highlight}` }] : []),
      ...(spec.batterMvp ? [{ k: '야수 MVP', v: `${spec.batterMvp.playerName} · ${spec.batterMvp.highlight}` }] : []),
    ];
    body = (
      <div className="absolute inset-0 overflow-hidden" style={sceneStyle(0, duration, true)}>
        <CineImage src={cineAsset('dugout')} fallback={fallbackBg} className="cine-move" style={anim('cineKenBurnsOut', duration, 0, 'linear')} />
        <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${secondary}f2 0%, ${secondary}b3 45%, transparent 100%)` }} />
        <div className="absolute left-[5%] right-[5%] sm:right-auto top-1/2 -translate-y-1/2 sm:max-w-[520px]">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-black tracking-[0.35em]" style={{ color: accent, ...anim('cineFadeUp', 500, 150) }}>
            <Trophy className="w-4 h-4" /> SPRING CAMP REVIEW
          </div>
          <div className="text-white font-black text-[clamp(24px,4.4vw,48px)] leading-tight" style={anim('cineFadeUp', 600, 300)}>
            {season} 스프링캠프 결산
          </div>
          <div className="mt-4 space-y-2">
            {items.map((it, i) => (
              <div
                key={it.k}
                className="cine-blur flex items-baseline gap-3 rounded-md bg-black/45 sm:backdrop-blur-sm border-l-[3px] px-3 py-2"
                style={{ borderColor: primary, ...anim('cineCountUp', 500, 700 + i * 380) }}
              >
                <span className="text-white/60 text-xs font-bold whitespace-nowrap w-16 shrink-0">{it.k}</span>
                <span className="text-white text-sm sm:text-base font-extrabold">{it.v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  } else {
    const from = placeOf(spec.fromLocation);
    label = `${teamName} 선수단 귀국`;
    body = (
      <div className="absolute inset-0 overflow-hidden" style={sceneStyle(0, duration, true)}>
        <div className="absolute inset-0" style={sceneStyle(0, 2000)}>
          <CineImage src={cineAsset('clouds')} fallback={fallbackBg} className="cine-move" style={anim('cinePanLeft', 2000, 0, 'linear')} />
        </div>
        <div className="absolute inset-0 bg-[#06101f]" style={sceneStyle(1700, duration, true)}>
          <RouteMap from={from} to={ICN_PLACE} color={primary} accent={accent} startMs={1800} durMs={1600} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/40" />
        <div className="absolute left-[5%] top-[calc(5vh+28px)] text-white" style={anim('cineFadeUp', 600, 200)}>
          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-black tracking-[0.35em]" style={{ color: accent }}>
            <Plane className="w-3.5 h-3.5" /> RETURN HOME
          </div>
          <div className="font-black text-[clamp(22px,4vw,44px)] leading-tight">선수단 귀국</div>
          <div className="text-white/75 font-bold text-xs sm:text-sm">
            {from.city} → 인천국제공항
          </div>
        </div>
        <div className="absolute right-[5%] bottom-[calc(5vh+24px)] text-right" style={anim('cineFadeUp', 700, 3000)}>
          <div className="text-white/80 text-xs sm:text-sm font-bold">ICN · 대한민국 도착</div>
          <div className="text-white font-black text-[clamp(20px,3.6vw,40px)] leading-none drop-shadow-lg">{season} 시즌 개막 준비</div>
        </div>
      </div>
    );
  }

  return (
    <SpringCampCineFrame
      durationMs={duration}
      onComplete={onComplete}
      lite={lite}
      label={label}
      sound={spec.kind === 'matchOpening' ? 'live_crowd_cheer' : undefined}
      accentHex={accent}
    >
      {body}
    </SpringCampCineFrame>
  );
};

export default SpringCampEventCinematic;
