import React from 'react';
import { motion } from 'motion/react';
import { Flame, Snowflake } from 'lucide-react';
import { KBO_TEAMS } from '../data/kboTeams';
import { computeEffectiveFieldingAtPosition } from '../engine/positionEngine';
import { getTeamStadium } from '../engine/stadiumManagementEngine';
import { CareerSave, Player, Position, TeamId } from '../types/kbo';

interface LineupDiamondViewProps {
  career: CareerSave;
  teamId: TeamId;
  lineupPlayers: Player[];
  onSelectPlayer?: (playerId: string) => void;
}

interface FieldCoord {
  x: number;
  y: number;
  label: string;
}

const FIELD_COORDS: Record<Exclude<Position, 'SP' | 'RP' | 'CL' | 'DH'>, FieldCoord> = {
  CF: { x: 250, y: 66, label: '중견수' },
  LF: { x: 108, y: 108, label: '좌익수' },
  RF: { x: 392, y: 108, label: '우익수' },
  SS: { x: 184, y: 176, label: '유격수' },
  '2B': { x: 316, y: 176, label: '2루수' },
  '3B': { x: 126, y: 238, label: '3루수' },
  '1B': { x: 374, y: 238, label: '1루수' },
  C: { x: 250, y: 316, label: '포수' },
};

function getProficiencyStroke(prof: number): {
  ring: string;
  badgeBg: string;
  label: string;
} {
  if (prof >= 85) {
    return { ring: '#10B981', badgeBg: '#065F46', label: '주포지션' };
  }
  if (prof >= 65) {
    return { ring: '#F59E0B', badgeBg: '#92400E', label: '서브' };
  }
  return { ring: '#F43F5E', badgeBg: '#9F1239', label: '미숙' };
}

/**
 * 선발 라인업 인터랙티브 야구장 다이아몬드 포메이션 뷰
 * - 외야 잔디 스트라이프 + 내야 흙 다이아몬드 + 8개 야수 포지션 + 선발투수(마운드) + 지명타자(더그아웃)
 * - 수비 숙련도 링 색상, 타순 배지, 컨디션 핫/콜드 오라, 클릭 시 선수 상세 모달 연동
 */
export const LineupDiamondView: React.FC<LineupDiamondViewProps> = ({
  career,
  teamId,
  lineupPlayers,
  onSelectPlayer,
}) => {
  const teamState = career.teams[teamId];
  const teamInfo = KBO_TEAMS[teamId];
  const accentColor = teamInfo?.primaryColor ?? '#EA580C';

  // Map defensive position -> assigned lineup player & batting slot
  const byPos = new Map<
    Position,
    { player: Player; orderNo: number; proficiency: number; duplicate: boolean }
  >();

  lineupPlayers.forEach((p, idx) => {
    const pos = (teamState.lineupPositions[p.id] ?? p.position) as Position;
    const eff = computeEffectiveFieldingAtPosition(p, pos);
    const prev = byPos.get(pos);
    if (prev) {
      byPos.set(pos, { ...prev, duplicate: true });
    } else {
      byPos.set(pos, {
        player: p,
        orderNo: idx + 1,
        proficiency: pos === 'DH' ? 100 : Math.round(eff.proficiency),
        duplicate: false,
      });
    }
  });

  // Next scheduled starting pitcher from rotation (synced with pitchingUsageEngine.ts)
  const rotationIds = teamState.rotationOrder ?? [];
  const nextSpIdx =
    rotationIds.length > 0
      ? ((teamState.nextStarterIdx ?? 0) % rotationIds.length + rotationIds.length) %
        rotationIds.length
      : 0;
  const nextSpId = rotationIds.length > 0 ? rotationIds[nextSpIdx] : undefined;
  const startingPitcher =
    (nextSpId ? career.players[nextSpId] : undefined) ??
    (rotationIds[0] ? career.players[rotationIds[0]] : undefined);

  const dhEntry = byPos.get('DH');

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-gradient-to-b from-slate-900 via-emerald-950/90 to-slate-950 text-white overflow-hidden shadow-md">
      <div className="px-3.5 py-2 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2 font-extrabold">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: accentColor, boxShadow: `0 0 8px ${accentColor}` }}
          />
          <span>선발 다이아몬드 포메이션</span>
          <span className="text-[10px] font-normal text-slate-400">
            (선수 클릭 시 상세 정보)
          </span>
        </div>
        <div className="flex items-center gap-2.5 text-[10px] text-slate-300">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            숙련 85+
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            서브 65~84
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            비숙련
          </span>
          <span className="inline-flex items-center gap-0.5 text-orange-300">
            <Flame className="w-3 h-3" /> 핫
          </span>
          <span className="inline-flex items-center gap-0.5 text-sky-300">
            <Snowflake className="w-3 h-3" /> 콜드
          </span>
        </div>
      </div>

      <div className="relative px-2 py-2.5 flex flex-col lg:flex-row items-center gap-3">
        <div className="w-full max-w-[520px] mx-auto relative">
          <svg
            viewBox="0 0 500 356"
            className="w-full h-auto block select-none"
            role="img"
            aria-label={`${teamInfo.name} 선발 라인업 야구장 포메이션`}
          >
            <defs>
              <radialGradient id="kboGrassGrad" cx="50%" cy="88%" r="85%">
                <stop offset="0%" stopColor="#15803D" />
                <stop offset="55%" stopColor="#166534" />
                <stop offset="100%" stopColor="#064E3B" />
              </radialGradient>
              <linearGradient id="kboDirtGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#B47B49" />
                <stop offset="100%" stopColor="#925E32" />
              </linearGradient>
              <clipPath id="kboFieldFanClip">
                <path d="M 250 326 L 34 110 A 268 268 0 0 1 466 110 Z" />
              </clipPath>
            </defs>

            {/* Outfield Wall / Warning Track */}
            <path
              d="M 250 332 L 24 106 A 278 278 0 0 1 476 106 Z"
              fill="#7C5435"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="2"
            />
            {/* Outfield Grass */}
            <path
              d="M 250 326 L 34 110 A 268 268 0 0 1 466 110 Z"
              fill="url(#kboGrassGrad)"
            />
            {/* Mowed Grass Stripes */}
            <g clipPath="url(#kboFieldFanClip)" opacity="0.16">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                <rect
                  key={i}
                  x={i * 52}
                  y="10"
                  width="26"
                  height="330"
                  fill="#BBF7D0"
                />
              ))}
            </g>

            {/* Club Banner on Center Fence */}
            <path
              d="M 192 26 A 276 276 0 0 1 308 26"
              fill="none"
              stroke={accentColor}
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.88"
            />
            <text
              x="250"
              y="20"
              textAnchor="middle"
              fill="rgba(255,255,255,0.75)"
              fontSize="9"
              fontWeight="800"
              letterSpacing="1.6"
            >
              {getTeamStadium(career, teamId).name.toUpperCase()}
            </text>

            {/* Foul Lines */}
            <line x1="250" y1="316" x2="34" y2="108" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />
            <line x1="250" y1="316" x2="466" y2="108" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />

            {/* Infield Dirt Arc */}
            <path
              d="M 250 322 L 136 218 A 126 126 0 0 1 364 218 Z"
              fill="url(#kboDirtGrad)"
              opacity="0.92"
            />
            {/* Infield Grass Diamond */}
            <polygon
              points="250,174 320,244 250,312 180,244"
              fill="#15803D"
              stroke="#B47B49"
              strokeWidth="2"
            />

            {/* Base Paths */}
            <polygon
              points="250,164 328,242 250,318 172,242"
              fill="none"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />

            {/* Pitcher's Mound */}
            <circle cx="250" cy="242" r="14" fill="#B47B49" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
            <rect x="245" y="241" width="10" height="2.6" rx="1" fill="#F8FAFC" />

            {/* Bases (1B, 2B, 3B, Home) */}
            <rect x="245" y="159" width="10" height="10" transform="rotate(45 250 164)" fill="#FFFFFF" />
            <rect x="323" y="237" width="10" height="10" transform="rotate(45 328 242)" fill="#FFFFFF" />
            <rect x="167" y="237" width="10" height="10" transform="rotate(45 172 242)" fill="#FFFFFF" />
            <polygon points="250,322 244,316 244,311 256,311 256,316" fill="#FFFFFF" />

            {/* 8 Defensive Fielder Nodes */}
            {(Object.keys(FIELD_COORDS) as Array<keyof typeof FIELD_COORDS>).map((posKey) => {
              const coord = FIELD_COORDS[posKey];
              const entry = byPos.get(posKey);
              if (!entry) {
                return (
                  <g key={posKey} transform={`translate(${coord.x}, ${coord.y})`}>
                    <circle
                      r="17"
                      fill="rgba(15,23,42,0.75)"
                      stroke="#F43F5E"
                      strokeWidth="1.8"
                      strokeDasharray="3 2"
                    />
                    <text y="3" textAnchor="middle" fill="#FDA4AF" fontSize="9.5" fontWeight="800">
                      {posKey} 누락
                    </text>
                  </g>
                );
              }
              const { player, orderNo, proficiency, duplicate } = entry;
              const tone = duplicate
                ? { ring: '#F43F5E', badgeBg: '#9F1239', label: '중복' }
                : getProficiencyStroke(proficiency);
              const isHot = (player.form ?? 0) >= 2;
              const isCold = (player.form ?? 0) <= -2;

              return (
                <g
                  key={posKey}
                  transform={`translate(${coord.x}, ${coord.y})`}
                  onClick={() => onSelectPlayer?.(player.id)}
                  className="cursor-pointer group"
                >
                  {/* Hot/Cold subtle aura ring */}
                  {(isHot || isCold) && (
                    <circle
                      r="23"
                      fill="none"
                      stroke={isHot ? '#FB923C' : '#38BDF8'}
                      strokeWidth="2"
                      opacity="0.65"
                      className="kbo-diamond-pulse"
                    />
                  )}
                  {/* Main Node */}
                  <circle
                    r="18"
                    fill="#0F172A"
                    stroke={tone.ring}
                    strokeWidth="2.6"
                  />
                  {/* Position pill top */}
                  <rect
                    x="-15"
                    y="-26"
                    width="30"
                    height="12"
                    rx="6"
                    fill={tone.badgeBg}
                    stroke={tone.ring}
                    strokeWidth="1"
                  />
                  <text
                    y="-17"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="8"
                    fontWeight="800"
                  >
                    {orderNo}번·{posKey}
                  </text>
                  {/* Player Surname / Short Name */}
                  <text
                    y="1"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="9.5"
                    fontWeight="800"
                  >
                    {player.name.length > 4 ? player.name.slice(0, 4) : player.name}
                  </text>
                  {/* OVR / Hot-Cold indicator */}
                  <text
                    y="12"
                    textAnchor="middle"
                    fill={isHot ? '#FDBA74' : isCold ? '#7DD3FC' : '#CBD5E1'}
                    fontSize="8"
                    fontWeight="700"
                  >
                    OVR {player.ability}
                    {isHot ? ' 🔥' : isCold ? ' ❄' : ''}
                  </text>
                </g>
              );
            })}

            {/* Starting Pitcher on the Mound */}
            {startingPitcher && (
              <g
                transform="translate(250, 242)"
                onClick={() => onSelectPlayer?.(startingPitcher.id)}
                className="cursor-pointer"
              >
                <circle
                  r="19"
                  fill="#0F172A"
                  stroke={accentColor}
                  strokeWidth="2.8"
                />
                <rect
                  x="-17"
                  y="-27"
                  width="34"
                  height="12"
                  rx="6"
                  fill={accentColor}
                />
                <text y="-18" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="800">
                  선발 SP
                </text>
                <text y="1" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800">
                  {startingPitcher.name.length > 4
                    ? startingPitcher.name.slice(0, 4)
                    : startingPitcher.name}
                </text>
                <text y="12" textAnchor="middle" fill="#FDE68A" fontSize="8" fontWeight="700">
                  OVR {startingPitcher.ability}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Right Side Compact Dugout Card: DH + Starting Pitcher Summary */}
        <div className="w-full lg:w-52 shrink-0 grid grid-cols-2 lg:grid-cols-1 gap-2 px-1.5 pb-1 lg:pr-2">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            onClick={() => dhEntry && onSelectPlayer?.(dhEntry.player.id)}
            disabled={!dhEntry}
            className="text-left p-2.5 rounded-lg border border-amber-400/35 bg-slate-900/85 hover:bg-slate-800/90 transition-colors"
          >
            <div className="flex items-center justify-between text-[10px] font-bold text-amber-300">
              <span>지명타자 (DH)</span>
              {dhEntry && <span className="font-mono-stats">{dhEntry.orderNo}번 타자</span>}
            </div>
            {dhEntry ? (
              <>
                <div className="text-xs font-extrabold text-white mt-0.5 truncate">
                  {dhEntry.player.name}
                </div>
                <div className="text-[10px] font-mono-stats text-slate-300 mt-0.5">
                  OVR {dhEntry.player.ability} · 폼{' '}
                  {dhEntry.player.form >= 0 ? `+${dhEntry.player.form}` : dhEntry.player.form}
                </div>
              </>
            ) : (
              <div className="text-[11px] text-rose-300 mt-0.5 font-semibold">DH 미지정</div>
            )}
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            onClick={() => startingPitcher && onSelectPlayer?.(startingPitcher.id)}
            disabled={!startingPitcher}
            className="text-left p-2.5 rounded-lg border border-white/15 bg-slate-900/85 hover:bg-slate-800/90 transition-colors"
          >
            <div className="flex items-center justify-between text-[10px] font-bold text-sky-300">
              <span>다음 예정 선발</span>
              <span className="font-mono-stats">
                #{nextSpIdx + 1}선발
              </span>
            </div>
            {startingPitcher ? (
              <>
                <div className="text-xs font-extrabold text-white mt-0.5 truncate">
                  {startingPitcher.name}
                </div>
                <div className="text-[10px] font-mono-stats text-slate-300 mt-0.5">
                  OVR {startingPitcher.ability} · 피로 {startingPitcher.fatigue ?? 0} · 폼{' '}
                  {startingPitcher.form >= 0 ? `+${startingPitcher.form}` : startingPitcher.form}
                </div>
              </>
            ) : (
              <div className="text-[11px] text-slate-400 mt-0.5">선발 미지정</div>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
};
