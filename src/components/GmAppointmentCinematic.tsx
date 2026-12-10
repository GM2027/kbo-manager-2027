import React, { useMemo } from 'react';
import { KBO_TEAMS } from '../data/kboTeams';
import type { CareerSave } from '../types/kbo';
import { getActiveExpansionProfile } from '../utils/expansionClubRegistry';
import { CineImage, SpringCampCineFrame, type CineSoundCue } from './SpringCampCineFrame';
import { anim, loadSpringCampCinematicSettings, prefersReducedMotion, sceneStyle } from './springCampCinematicShared';
import { TeamLogo } from './TeamLogo';
import { teamColors, teamEnglishName } from './gmFlowShared';
import stadiumNightImg from '../assets/images/title_kbo_stadium_hero_1795524143792.jpg';

/**
 * 구단 확정 후 단장 부임 연출: WELCOME TO {구단} 한 장면만 재생 후 커리어 시작
 * - 좌측 휘날리는 구단 깃발 위 대형 로고 · 우측 야간 구장 + 부임 문구
 * - 건너뛰기(버튼/ESC)·사운드·간소화 모드는 스프링캠프 시네마틱 프레임 공용 사용
 */

interface Props {
  career: CareerSave;
  onComplete: () => void;
}

const WELCOME_TO_MS = 3600;
const CUES: CineSoundCue[] = [
  { atMs: 0, sound: 'cine_whoosh', volume: 0.6 },
  { atMs: 400, sound: 'cine_title_hit' },
];

const LOCAL_KEYFRAMES = `
@keyframes gmCloth { 0%,100% { transform: translateX(0) skewX(-8deg); } 50% { transform: translateX(-6%) skewX(-4deg); } }
.cine-lite .gm-move { animation: none !important; }
`;

function gmLabelOf(career: CareerSave): string {
  const raw = career.gmName?.trim();
  if (!raw || raw === '단장') return '신임 단장';
  return raw.endsWith('단장') ? raw : `${raw} 단장`;
}

export const GmAppointmentCinematic: React.FC<Props> = ({ career, onComplete }) => {
  const teamId = career.playerTeamId;
  const info = KBO_TEAMS[teamId];
  const exp = teamId === '신생' ? career.expansion?.profile ?? getActiveExpansionProfile() : null;
  const clubName = exp?.name || info.name;
  const english = teamEnglishName(teamId);
  const c = teamColors(teamId);
  const gmLabel = gmLabelOf(career);
  const season = career.season;
  const lite = useMemo(() => loadSpringCampCinematicSettings().lite || prefersReducedMotion(), []);

  return (
    <SpringCampCineFrame
      durationMs={WELCOME_TO_MS}
      onComplete={onComplete}
      lite={lite}
      label={`${clubName} 단장 부임 연출`}
      cues={CUES}
      images={[stadiumNightImg]}
      accentHex={c.bright}
    >
      <style>{LOCAL_KEYFRAMES}</style>
      {/* ── C. WELCOME TO (구단 깃발 위 로고 · 야간 구장) ──────────── */}
      <div className="absolute inset-0 bg-black" style={sceneStyle(0, WELCOME_TO_MS, true)}>
        {/* 우측: 야간 구장 */}
        <div className="absolute inset-0 cine-move" style={{ animation: `cineKenBurnsIn ${WELCOME_TO_MS + 600}ms ease-out 0ms both` }}>
          <CineImage src={stadiumNightImg} fallback="linear-gradient(180deg,#0a1230,#05070d)" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#050a1c]/50 to-[#050a1c]/80" />
        {/* 좌측: 휘날리는 구단 깃발 */}
        <div
          className="absolute inset-y-0 left-0 w-full sm:w-[58%] overflow-hidden"
          style={{ clipPath: 'polygon(0 0, 100% 0, 82% 100%, 0 100%)', ...anim('cineFadeIn', 500, 0) }}
        >
          <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${c.secondary} 0%, ${c.primary} 55%, ${c.secondary} 100%)` }} />
          {[0, 1, 2, 3].map((k) => (
            <div
              key={k}
              className="gm-move absolute -inset-x-[20%] h-[34%]"
              style={{
                top: `${k * 28 - 6}%`,
                background: `linear-gradient(180deg, transparent, rgba(255,255,255,${k % 2 ? 0.1 : 0.05}) 45%, rgba(0,0,0,.22) 100%)`,
                animation: `gmCloth ${2400 + k * 350}ms ease-in-out ${k * 200}ms infinite`,
              }}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-black/40" />
          <div className="absolute left-[8%] sm:left-[14%] top-[20%] sm:top-1/2 sm:-translate-y-1/2" style={anim('cineLogoIn', 800, 300)}>
            <div className="w-[min(36vw,300px)] aspect-square drop-shadow-[0_18px_40px_rgba(0,0,0,.6)] rounded-full bg-white/95 p-[9%] flex items-center justify-center ring-4 ring-white/30">
              <TeamLogo teamId={teamId} size="xl" bare className="!w-full !h-full" />
            </div>
          </div>
        </div>
        {/* 우측 텍스트 */}
        <div className="absolute right-[6vw] left-[8vw] sm:left-auto bottom-[16vh] sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:max-w-[42vw] text-left">
          <div className="font-black italic text-white/90 text-[clamp(18px,3vw,36px)] leading-none" style={anim('cineFadeUp', 600, 500)}>
            WELCOME TO
          </div>
          <div
            className="mt-1 font-black italic text-white text-[clamp(32px,6vw,76px)] leading-[0.95] drop-shadow-[0_6px_24px_rgba(0,0,0,.7)]"
            style={anim('cineFadeUp', 700, 750)}
          >
            {english}
          </div>
          <div className="mt-3 h-[3px] w-24 origin-left" style={{ background: c.bright, ...anim('cineBarIn', 500, 1100) }} />
          <div className="mt-3 text-white font-extrabold text-[clamp(15px,2.2vw,26px)]" style={anim('cineFadeUp', 600, 1300)}>
            {clubName} 단장으로 부임합니다
          </div>
          <div className="mt-1 text-white/65 text-xs sm:text-sm font-bold" style={anim('cineFadeUp', 600, 1500)}>
            {gmLabel} · {season}시즌
          </div>
        </div>
      </div>
    </SpringCampCineFrame>
  );
};