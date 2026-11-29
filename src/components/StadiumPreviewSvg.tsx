import React from 'react';
import { motion } from 'motion/react';
import { KBO_TEAMS } from '../data/kboTeams';
import { StadiumFenceProfile, TeamId } from '../types/kbo';

interface StadiumPreviewSvgProps {
  teamId: TeamId;
  stadiumName: string;
  capacity: number;
  parkFactor: number;
  fenceProfile: StadiumFenceProfile;
  isDome: boolean;
  stadiumLevel: number;
}

function getFenceDimensions(parkFactor: number): {
  leftM: number;
  centerM: number;
  rightM: number;
  wallHeightM: number;
  /** Visual radius multiplier for outfield fence arc (smaller = hitter friendly) */
  arcRadiusOffset: number;
} {
  if (parkFactor <= 0.92) {
    return { leftM: 103, centerM: 127, rightM: 103, wallHeightM: 4.8, arcRadiusOffset: 14 };
  }
  if (parkFactor <= 0.98) {
    return { leftM: 101, centerM: 125, rightM: 101, wallHeightM: 3.6, arcRadiusOffset: 7 };
  }
  if (parkFactor <= 1.03) {
    return { leftM: 99, centerM: 122, rightM: 99, wallHeightM: 2.8, arcRadiusOffset: 0 };
  }
  if (parkFactor <= 1.08) {
    return { leftM: 97, centerM: 119, rightM: 97, wallHeightM: 2.4, arcRadiusOffset: -7 };
  }
  return { leftM: 95, centerM: 116, rightM: 95, wallHeightM: 2.0, arcRadiusOffset: -14 };
}

/**
 * 홈구장 리모델링 실시간 SVG 스태디움 조감도 프리뷰
 * - 외야 펜스 프리셋(파크팩터)에 따라 담장 거리·높이 실시간 애니메이션 변경
 * - 수용 인원·구장 레벨에 따라 상층 관중석 증축 시각화
 * - 돔구장 신축 여부에 따라 반투명 지오데식 돔 지붕 + 실내 조명 빔 vs 야외 나이트 조명탑 전환
 */
export const StadiumPreviewSvg: React.FC<StadiumPreviewSvgProps> = ({
  teamId,
  stadiumName,
  capacity,
  parkFactor,
  fenceProfile,
  isDome,
  stadiumLevel,
}) => {
  const teamInfo = KBO_TEAMS[teamId];
  const primary = teamInfo?.primaryColor ?? '#EA580C';
  const dim = getFenceDimensions(parkFactor);
  const hasUpperDeck = capacity >= 22000 || stadiumLevel >= 4;
  const hasMegaDeck = capacity >= 25500 || isDome;

  // Fence top control Y shifts with parkFactor (higher Y = closer fence = hitter friendly)
  const fenceTopY = 58 - dim.arcRadiusOffset;
  const fenceSideX = 56 - dim.arcRadiusOffset * 0.55;
  const fenceSideRightX = 460 - fenceSideX;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-white overflow-hidden relative shadow-lg">
      {/* Top Broadcast Tag */}
      <div className="px-3.5 py-2 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] bg-slate-900/80">
        <div className="flex items-center gap-2 font-extrabold">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: primary, boxShadow: `0 0 8px ${primary}` }}
          />
          <span>{stadiumName}</span>
          <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-mono-stats text-slate-200">
            {isDome ? '실내 돔구장' : '야외 스태디움'}
          </span>
        </div>
        <div className="flex items-center gap-2.5 font-mono-stats text-[10px] text-slate-300">
          <span>좌 {dim.leftM}m · 중 {dim.centerM}m · 우 {dim.rightM}m</span>
          <span>담장 {dim.wallHeightM.toFixed(1)}m</span>
          <span className="font-bold text-orange-300">PF {parkFactor.toFixed(2)}</span>
        </div>
      </div>

      <div className="relative">
        <svg
          viewBox="0 0 460 250"
          className="w-full h-auto max-h-[250px] block select-none"
          role="img"
          aria-label={`${stadiumName} 스태디움 실시간 프리뷰`}
        >
          <defs>
            <radialGradient id="stadiumNightSky" cx="50%" cy="20%" r="85%">
              <stop offset="0%" stopColor={isDome ? '#0C4A6E' : '#1E293B'} />
              <stop offset="65%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
            <radialGradient id="stadiumFieldGrass" cx="50%" cy="84%" r="75%">
              <stop offset="0%" stopColor="#16A34A" />
              <stop offset="65%" stopColor="#15803D" />
              <stop offset="100%" stopColor="#065F46" />
            </radialGradient>
            <linearGradient id="stadiumLightBeam" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
            <radialGradient id="domeGlassGrad" cx="50%" cy="30%" r="72%">
              <stop offset="0%" stopColor="rgba(186,230,253,0.28)" />
              <stop offset="60%" stopColor="rgba(56,189,248,0.10)" />
              <stop offset="100%" stopColor="rgba(14,165,233,0.22)" />
            </radialGradient>
          </defs>

          {/* Night Stadium Backdrop */}
          <rect x="0" y="0" width="460" height="250" fill="url(#stadiumNightSky)" />

          {/* Outer Mega Deck Ring (if >= 25,500 seats or Dome) */}
          {hasMegaDeck && (
            <ellipse
              cx="230"
              cy="144"
              rx="212"
              ry="102"
              fill="rgba(30,41,59,0.85)"
              stroke={primary}
              strokeWidth="2"
              strokeOpacity="0.6"
            />
          )}

          {/* Upper Bowl Grandstands */}
          <ellipse
            cx="230"
            cy="146"
            rx={hasUpperDeck ? 196 : 178}
            ry={hasUpperDeck ? 94 : 84}
            fill="#1E293B"
            stroke="rgba(148,163,184,0.35)"
            strokeWidth="1.5"
          />

          {/* Lower Bowl Seating Bowl */}
          <ellipse
            cx="230"
            cy="150"
            rx="170"
            ry="79"
            fill="#334155"
            stroke={primary}
            strokeWidth="2.5"
            strokeOpacity="0.85"
          />

          {/* Animated Crowd Sparkle Dots in Stands */}
          {[
            [92, 136], [108, 118], [134, 96], [176, 84], [284, 84],
            [326, 96], [352, 118], [368, 136], [116, 178], [344, 178],
            [154, 206], [306, 206], [230, 220],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={idx % 3 === 0 ? 2 : 1.4}
              fill={idx % 2 === 0 ? primary : '#F8FAFC'}
              opacity="0.72"
            />
          ))}

          {/* Dynamic Outfield Wall + Grass (animated path transitions) */}
          <motion.path
            animate={{
              d: `M 230 212 L ${fenceSideX} 122 Q 230 ${fenceTopY - 22} ${fenceSideRightX} 122 Z`,
            }}
            transition={{ type: 'spring', stiffness: 180, damping: 22 }}
            fill="#7C5435"
            stroke={primary}
            strokeWidth="3.5"
          />
          <motion.path
            animate={{
              d: `M 230 208 L ${fenceSideX + 8} 124 Q 230 ${fenceTopY - 12} ${fenceSideRightX - 8} 124 Z`,
            }}
            transition={{ type: 'spring', stiffness: 180, damping: 22 }}
            fill="url(#stadiumFieldGrass)"
          />

          {/* Infield Dirt & Diamond */}
          <path
            d="M 230 208 L 166 154 Q 230 124 294 154 Z"
            fill="#A16A3D"
            opacity="0.92"
          />
          <polygon points="230,144 266,176 230,206 194,176" fill="#15803D" />
          <circle cx="230" cy="176" r="6" fill="#B47B49" />
          <rect x="228" y="141" width="4" height="4" transform="rotate(45 230 143)" fill="#FFF" />
          <rect x="264" y="174" width="4" height="4" transform="rotate(45 266 176)" fill="#FFF" />
          <rect x="192" y="174" width="4" height="4" transform="rotate(45 194 176)" fill="#FFF" />

          {/* Centerfield LED Scoreboard */}
          <rect
            x="176"
            y="14"
            width="108"
            height="24"
            rx="4"
            fill="#020617"
            stroke={primary}
            strokeWidth="1.6"
          />
          <text
            x="230"
            y="24"
            textAnchor="middle"
            fill="#FDE047"
            fontSize="7.5"
            fontWeight="800"
            letterSpacing="0.8"
          >
            {teamInfo.shortName} HOME · {fenceProfile}
          </text>
          <text
            x="230"
            y="34"
            textAnchor="middle"
            fill="#CBD5E1"
            fontSize="7"
            fontWeight="700"
          >
            {capacity.toLocaleString()} SEATS · LV.{stadiumLevel}
          </text>

          {/* Fence Distance Markers */}
          <text x={fenceSideX + 12} y="114" fontSize="8" fontWeight="800" fill="#FDE68A">
            {dim.leftM}m
          </text>
          <text x="230" y={fenceTopY + 6} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#FDE68A">
            {dim.centerM}m
          </text>
          <text x={fenceSideRightX - 12} y="114" textAnchor="end" fontSize="8" fontWeight="800" fill="#FDE68A">
            {dim.rightM}m
          </text>

          {/* Light Beams / Geodesic Dome Roof Overlay */}
          {isDome ? (
            <g>
              <ellipse
                cx="230"
                cy="142"
                rx="212"
                ry="101"
                fill="url(#domeGlassGrad)"
                stroke="#38BDF8"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              {/* Dome structural ribs */}
              <path d="M 38 118 Q 230 34 422 118" fill="none" stroke="rgba(186,230,253,0.4)" strokeWidth="1.4" />
              <path d="M 60 176 Q 230 88 400 176" fill="none" stroke="rgba(186,230,253,0.3)" strokeWidth="1.2" />
              <path d="M 150 52 Q 230 142 310 232" fill="none" stroke="rgba(186,230,253,0.22)" strokeWidth="1" />
              <path d="M 310 52 Q 230 142 150 232" fill="none" stroke="rgba(186,230,253,0.22)" strokeWidth="1" />
              {/* Indoor Dome Ring Lights */}
              <ellipse
                cx="230"
                cy="140"
                rx="132"
                ry="54"
                fill="none"
                stroke="#E0F2FE"
                strokeWidth="1.5"
                strokeDasharray="3 7"
                opacity="0.7"
              />
            </g>
          ) : (
            <g opacity="0.65">
              {/* 4 Outdoor Floodlight Towers + Soft Light Cones */}
              <polygon points="36,30 156,144 92,164" fill="url(#stadiumLightBeam)" />
              <polygon points="424,30 304,144 368,164" fill="url(#stadiumLightBeam)" />
              <circle cx="36" cy="30" r="5" fill="#FEF08A" />
              <circle cx="424" cy="30" r="5" fill="#FEF08A" />
              <circle cx="52" cy="212" r="4" fill="#FEF08A" />
              <circle cx="408" cy="212" r="4" fill="#FEF08A" />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
