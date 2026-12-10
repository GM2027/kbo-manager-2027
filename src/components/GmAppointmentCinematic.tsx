import React, { lazy, useMemo, useState } from 'react';
import { KBO_TEAMS } from '../data/kboTeams';
import type { CareerSave } from '../types/kbo';
import { resolvePublicAssetUrl } from '../utils/assetUrl';
import { getActiveExpansionProfile } from '../utils/expansionClubRegistry';
import { CineImage, SpringCampCineFrame, type CineSoundCue } from './SpringCampCineFrame';
import { anim, loadSpringCampCinematicSettings, prefersReducedMotion, sceneStyle } from './springCampCinematicShared';
import { TeamLogo } from './TeamLogo';
import { teamColors, teamEnglishName, teamStadiumImage } from './gmFlowShared';
import stadiumNightImg from '../assets/images/title_kbo_stadium_hero_1795524143792.jpg';

const GmInaugurationAnimation = lazy(() =>
  import('./GmInaugurationAnimation').then((m) => ({ default: m.GmInaugurationAnimation }))
);

/**
 * 단장 선임 시네마틱 (구단 선택 → 단장 취임 흐름)
 * - opening: CHOOSE YOUR CLUB 깃발 → 팀 선택 카드(선택 구단 강조) → WELCOME TO → 신임 단장 선임 발표 → 계약 완료 → OUR HOME (시즌 목표)
 * - welcome: 단장실 입장 (WELCOME, GM)
 * - 사진이 없는 장면(본사·계약서·단장실)은 팀 컬러·로고 기반 CSS 연출
 * - 건너뛰기(버튼/ESC)·사운드·간소화 모드는 스프링캠프 시네마틱 프레임 공용 사용
 */

interface Props {
  career: CareerSave;
  stage: 'opening' | 'welcome';
  onComplete: () => void;
}

// 장면 시작 시각: CHOOSE YOUR CLUB 깃발 → 팀 선택 카드 → WELCOME TO → 선임 발표 → 계약 → OUR HOME
const SA = 0;
const SB = 2600;
const SC = 5200;
const S2 = 8000;
const S3 = 10800;
const S4 = 14000;
const OPENING_MS = 17200;
const WELCOME_MS = 5400;
/** 피날레 장면에서 선택 구단이 강조되는 시점 (장면 내 상대 ms) */
const PICK_AT = 1300;

/** 깃발 · 카드 순서 (KBO 구단 기본 순서) */
const CLUB_ORDER: CareerSave['playerTeamId'][] = ['LG', 'KT', 'SSG', 'NC', '두산', 'KIA', '롯데', '삼성', '한화', '키움'];

const OPENING_CUES: CineSoundCue[] = [
  { atMs: SA, sound: 'cine_whoosh', volume: 0.6 },
  { atMs: SA + PICK_AT, sound: 'cine_title_hit', volume: 0.6 },
  { atMs: SB - 100, sound: 'cine_whoosh' },
  { atMs: SB + PICK_AT, sound: 'club_select' },
  { atMs: SC - 100, sound: 'cine_whoosh' },
  { atMs: SC + 400, sound: 'cine_title_hit' },
  { atMs: S2 - 100, sound: 'cine_whoosh' },
  { atMs: S2 + 300, sound: 'cine_airport_chime', volume: 0.7 },
  { atMs: S3 - 100, sound: 'cine_whoosh' },
  { atMs: S3 + 1500, sound: 'cine_vs_slam', volume: 0.8 },
  { atMs: S4 - 100, sound: 'cine_whoosh' },
  { atMs: S4 + 500, sound: 'cine_title_hit' },
];
const WELCOME_CUES: CineSoundCue[] = [{ atMs: 350, sound: 'cine_title_hit' }];

const LOCAL_KEYFRAMES = `
@keyframes gmFlagWave { 0%,100% { transform: perspective(900px) rotateY(-9deg) skewY(-2deg); } 50% { transform: perspective(900px) rotateY(7deg) skewY(2deg); } }
@keyframes gmFlagSheen { from { transform: translateX(-60%); } to { transform: translateX(60%); } }
@keyframes gmTicker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes gmSign { from { width: 0; } to { width: 100%; } }
@keyframes gmPenMove { 0% { transform: translate(-40px, 6px) rotate(-32deg); opacity: 0; } 15% { opacity: 1; } 100% { transform: translate(120px, 0) rotate(-32deg); opacity: 1; } }
@keyframes gmWindowGlow { 0%,100% { opacity: .55; } 50% { opacity: .95; } }
@keyframes gmFlash { 0%,100% { opacity: 0; } 50% { opacity: .9; } }
@keyframes gmBannerWave { 0%,100% { transform: skewY(-3deg) scaleX(1); } 50% { transform: skewY(3deg) scaleX(.96); } }
@keyframes gmFlagDrop { from { opacity: 0; transform: translateY(-40px); } to { opacity: 1; transform: translateY(0); } }
@keyframes gmPick { 0% { transform: scale(1); } 50% { transform: scale(1.12); } 100% { transform: scale(1.08); } }
@keyframes gmDim { to { opacity: .35; filter: grayscale(.6); } }
@keyframes gmRing { from { box-shadow: 0 0 0 0 rgba(255,255,255,0); } to { box-shadow: 0 0 0 3px var(--ring), 0 0 40px 6px var(--ring); } }
@keyframes gmCloth { 0%,100% { transform: translateX(0) skewX(-8deg); } 50% { transform: translateX(-6%) skewX(-4deg); } }
.cine-lite .gm-move { animation: none !important; }
`;

function gmLabelOf(career: CareerSave): string {
  const raw = career.gmName?.trim();
  if (!raw || raw === '단장') return '신임 단장';
  return raw.endsWith('단장') ? raw : `${raw} 단장`;
}

export const GmAppointmentCinematic: React.FC<Props> = ({ career, stage, onComplete }) => {
  const teamId = career.playerTeamId;
  const info = KBO_TEAMS[teamId];
  const exp = teamId === '신생' ? career.expansion?.profile ?? getActiveExpansionProfile() : null;
  const clubName = exp?.name || info.name;
  const english = teamEnglishName(teamId);
  const c = teamColors(teamId);
  const gmLabel = gmLabelOf(career);
  const season = career.season;
  const lite = useMemo(() => loadSpringCampCinematicSettings().lite || prefersReducedMotion(), []);

  const stadiumName = useMemo(() => {
    const id = career.stadiumSystem?.teamOps?.[teamId]?.currentStadiumId;
    const st = id ? career.stadiumSystem?.stadiums?.[id] : undefined;
    return st?.name || exp?.stadiumName || info.stadium;
  }, [career, teamId, exp, info]);
  const stadiumImg = useMemo(() => {
    const id = career.stadiumSystem?.teamOps?.[teamId]?.currentStadiumId;
    const st = id ? career.stadiumSystem?.stadiums?.[id] : undefined;
    const path = st?.imagePath || exp?.stadiumImagePath;
    return path ? resolvePublicAssetUrl(path) : teamStadiumImage(teamId);
  }, [career, teamId, exp]);
  const goal = exp?.clubGoal || career.ownerEval?.targetRankLabel || '포스트시즌 진출';
  const city = exp?.cityLabel || info.city;

  const teamGrad = `linear-gradient(135deg, ${c.secondary} 0%, ${c.primary} 100%)`;

  if (stage === 'welcome') {
    return (
      <SpringCampCineFrame
        durationMs={WELCOME_MS}
        onComplete={onComplete}
        lite={lite}
        label={`${clubName} 단장실 입장 연출`}
        cues={WELCOME_CUES}
        accentHex={c.bright}
      >
        <style>{LOCAL_KEYFRAMES}</style>
        <div className="absolute inset-0" style={sceneStyle(0, WELCOME_MS, true)}>
          <GmOffice teamId={teamId} colors={c} />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent" />
          <div className="absolute left-[7vw] top-1/2 -translate-y-1/2 max-w-[86vw] sm:max-w-[48vw]">
            <div className="text-[11px] sm:text-xs font-black tracking-[0.32em] text-white/70" style={anim('cineFadeUp', 600, 300)}>
              {clubName} · {season} SEASON
            </div>
            <div
              className="mt-2 font-black italic text-white leading-[0.95] text-[clamp(40px,8vw,92px)] drop-shadow-[0_6px_24px_rgba(0,0,0,0.7)]"
              style={anim('cineFadeUp', 700, 500)}
            >
              WELCOME,
              <br />
              <span style={{ color: c.bright }}>GM</span>
            </div>
            <div className="mt-3 h-[3px] w-28 origin-left" style={{ background: c.bright, ...anim('cineBarIn', 600, 1000) }} />
            <div className="mt-4 text-white/95 font-extrabold text-[clamp(16px,2.2vw,24px)]" style={anim('cineFadeUp', 700, 1300)}>
              {gmLabel}님, 단장실에 오신 것을 환영합니다.
            </div>
            <div className="mt-1.5 text-white/75 font-bold text-[clamp(13px,1.6vw,18px)]" style={anim('cineFadeUp', 700, 1800)}>
              이제, 구단의 미래를 이끌어가십시오.
            </div>
          </div>
        </div>
      </SpringCampCineFrame>
    );
  }

  return (
    <SpringCampCineFrame
      durationMs={OPENING_MS}
      onComplete={onComplete}
      lite={lite}
      label={`${clubName} 신임 단장 선임 연출`}
      cues={OPENING_CUES}
      images={[stadiumImg, stadiumNightImg]}
      accentHex={c.bright}
    >
      <style>{LOCAL_KEYFRAMES}</style>

      {/* ── A. CHOOSE YOUR CLUB (야간 구장 · 10구단 깃발 · 선택 구단 강조) ── */}
      <div className="absolute inset-0" style={sceneStyle(SA, SB)}>
        <div className="absolute inset-0 cine-move" style={{ animation: `cineKenBurnsIn ${SB - SA + 600}ms ease-out ${SA}ms both` }}>
          <CineImage src={stadiumNightImg} fallback="linear-gradient(180deg,#0a1230,#05070d)" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#050a1c]/70 via-[#050a1c]/40 to-[#050a1c]/85" />
        <div className="absolute inset-x-0 top-[11vh] text-center px-4" style={anim('cineFadeUp', 700, SA + 150)}>
          <div className="font-black italic text-white text-[clamp(28px,5.6vw,64px)] leading-none drop-shadow-[0_4px_20px_rgba(0,0,0,.7)]">CHOOSE YOUR CLUB</div>
          <div className="mt-2 text-white/90 font-bold text-[clamp(14px,2vw,22px)]">당신의 팀을 선택하세요</div>
        </div>
        <div className="absolute inset-x-[3vw] top-[38vh] bottom-[14vh] flex items-start justify-center gap-[1.2vw]">
          {CLUB_ORDER.map((tid, i) => {
            const fc = teamColors(tid);
            const mine = tid === teamId;
            return (
              <div
                key={tid}
                className="relative flex-1 max-w-[120px] h-full flex flex-col items-center"
                style={{
                  ...anim('gmFlagDrop', 500, SA + 250 + i * 70),
                  ...(mine ? {} : { animation: `gmFlagDrop 500ms cubic-bezier(.22,.8,.26,1) ${SA + 250 + i * 70}ms both, gmDim 500ms ease-out ${SA + PICK_AT}ms forwards` }),
                }}
              >
                <div className="w-full h-[4px] rounded bg-gradient-to-r from-slate-300 to-slate-500" />
                <div
                  className="relative w-[92%] h-[min(32vh,240px)] origin-top"
                  style={mine ? { ...anim('gmPick', 600, SA + PICK_AT), ['--ring' as string]: fc.bright } : undefined}
                >
                  <div
                    className="gm-move absolute inset-0 origin-top"
                    style={{
                      background: `linear-gradient(180deg, ${fc.primary} 0%, ${fc.secondary} 150%)`,
                      clipPath: 'polygon(0 0, 100% 0, 100% 86%, 50% 100%, 0 86%)',
                      animation: `gmBannerWave ${2200 + (i % 3) * 300}ms ease-in-out ${i * 120}ms infinite`,
                    }}
                  >
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(100deg, transparent 20%, rgba(255,255,255,.16) 45%, transparent 70%)' }} />
                    <div className="absolute inset-x-[10%] top-[22%] aspect-square rounded-full bg-white/95 p-[10%] flex items-center justify-center shadow-lg">
                      <TeamLogo teamId={tid} size="lg" bare className="!w-full !h-full" />
                    </div>
                  </div>
                  {mine && (
                    <div
                      className="absolute -inset-1 rounded-sm pointer-events-none"
                      style={{ ['--ring' as string]: fc.bright, animation: `gmRing 500ms ease-out ${SA + PICK_AT}ms both` }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── B. 팀 선택 카드 (선택 구단 카드 강조) ───────────────── */}
      <div className="absolute inset-0" style={sceneStyle(SB, SC)}>
        <div className="absolute inset-0 cine-move" style={{ animation: `cineKenBurnsOut ${SC - SB + 600}ms ease-out ${SB}ms both` }}>
          <CineImage src={stadiumNightImg} fallback="linear-gradient(180deg,#0a1230,#05070d)" />
        </div>
        <div className="absolute inset-0 bg-[#050a1c]/75" />
        <div className="absolute inset-x-[5vw] top-[9vh] bottom-[8vh] flex flex-col">
          <div className="flex items-baseline gap-3" style={anim('cineFadeUp', 600, SB + 100)}>
            <span className="text-white font-black text-[clamp(20px,2.8vw,32px)]">팀 선택</span>
            <span className="text-white/80 font-bold italic text-[clamp(12px,1.5vw,18px)]">Choose Your Club</span>
          </div>
          <div className="mt-[2.5vh] flex-1 grid grid-cols-2 sm:grid-cols-5 gap-[1.6vw] content-center">
            {CLUB_ORDER.map((tid, i) => {
              const fc = teamColors(tid);
              const mine = tid === teamId;
              const enter = `cineCountUp 500ms cubic-bezier(.22,.8,.26,1) ${SB + 200 + i * 60}ms both`;
              return (
                <div
                  key={tid}
                  className="relative aspect-[16/10] sm:aspect-[4/3] rounded-xl overflow-hidden"
                  style={{
                    animation: mine
                      ? `${enter}, gmPick 600ms cubic-bezier(.2,1.3,.4,1) ${SB + PICK_AT}ms forwards`
                      : `${enter}, gmDim 500ms ease-out ${SB + PICK_AT}ms forwards`,
                    zIndex: mine ? 2 : 1,
                  }}
                >
                  <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${fc.secondary}, ${fc.primary})` }} />
                  <img src={teamStadiumImage(tid)} alt="" draggable={false} className="absolute inset-0 w-full h-full object-cover opacity-55" />
                  <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 20%, ${fc.secondary}ee 95%)` }} />
                  <div className="absolute inset-x-0 top-[14%] flex justify-center">
                    <TeamLogo teamId={tid} size="lg" bare className="!w-[42%] !h-auto aspect-square drop-shadow-[0_4px_10px_rgba(0,0,0,.6)]" />
                  </div>
                  <div className="absolute inset-x-0 bottom-[6%] text-center">
                    <div className="text-white font-black text-[clamp(10px,1.2vw,14px)] truncate px-1">{KBO_TEAMS[tid].name}</div>
                    <div className="text-white/70 font-bold text-[clamp(9px,1vw,12px)]">{KBO_TEAMS[tid].city}</div>
                  </div>
                  <div
                    className="absolute inset-0 rounded-xl pointer-events-none"
                    style={mine ? { ['--ring' as string]: fc.bright, animation: `gmRing 500ms ease-out ${SB + PICK_AT}ms both` } : { boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.15)' }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── C. WELCOME TO (구단 깃발 위 로고 · 야간 구장) ──────────── */}
      <div className="absolute inset-0 bg-black" style={sceneStyle(SC, S2)}>
        {/* 우측: 야간 구장 */}
        <div className="absolute inset-0 cine-move" style={{ animation: `cineKenBurnsIn ${S2 - SC + 600}ms ease-out ${SC}ms both` }}>
          <CineImage src={stadiumNightImg} fallback="linear-gradient(180deg,#0a1230,#05070d)" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#050a1c]/50 to-[#050a1c]/80" />
        {/* 좌측: 휘날리는 구단 깃발 */}
        <div
          className="absolute inset-y-0 left-0 w-full sm:w-[58%] overflow-hidden"
          style={{ clipPath: 'polygon(0 0, 100% 0, 82% 100%, 0 100%)', ...anim('cineFadeIn', 500, SC) }}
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
          <div className="absolute left-[8%] sm:left-[14%] top-[20%] sm:top-1/2 sm:-translate-y-1/2" style={anim('cineLogoIn', 800, SC + 300)}>
            <div className="w-[min(36vw,300px)] aspect-square drop-shadow-[0_18px_40px_rgba(0,0,0,.6)] rounded-full bg-white/95 p-[9%] flex items-center justify-center ring-4 ring-white/30">
              <TeamLogo teamId={teamId} size="xl" bare className="!w-full !h-full" />
            </div>
          </div>
        </div>
        {/* 우측 텍스트 */}
        <div className="absolute right-[6vw] left-[8vw] sm:left-auto bottom-[16vh] sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:max-w-[42vw] text-left">
          <div className="font-black italic text-white/90 text-[clamp(18px,3vw,36px)] leading-none" style={anim('cineFadeUp', 600, SC + 500)}>
            WELCOME TO
          </div>
          <div
            className="mt-1 font-black italic text-white text-[clamp(32px,6vw,76px)] leading-[0.95] drop-shadow-[0_6px_24px_rgba(0,0,0,.7)]"
            style={anim('cineFadeUp', 700, SC + 750)}
          >
            {english}
          </div>
          <div className="mt-3 h-[3px] w-24 origin-left" style={{ background: c.bright, ...anim('cineBarIn', 500, SC + 1100) }} />
          <div className="mt-3 text-white font-extrabold text-[clamp(15px,2.2vw,26px)]" style={anim('cineFadeUp', 600, SC + 1300)}>
            {clubName} 단장으로 부임합니다
          </div>
          <div className="mt-1 text-white/65 text-xs sm:text-sm font-bold" style={anim('cineFadeUp', 600, SC + 1500)}>
            {gmLabel} · {season}시즌
          </div>
        </div>
      </div>

      {/* ── 2. OFFICIAL ANNOUNCEMENT (구단 본사) ─────────────── */}
      <div className="absolute inset-0" style={sceneStyle(S2, S3)}>
        <ClubHq teamId={teamId} colors={c} delayMs={S2} />
        <div className="absolute left-[6vw] top-[16vh] max-w-[60vw] sm:max-w-[48vw]" style={anim('cineFadeUp', 700, S2 + 300)}>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm text-[11px] sm:text-xs font-black tracking-[0.25em] text-white" style={{ background: c.primary }}>
            OFFICIAL ANNOUNCEMENT
          </div>
          <div className="mt-2 text-white font-black text-[clamp(22px,4vw,46px)] leading-tight drop-shadow-[0_4px_18px_rgba(0,0,0,.7)]">
            {clubName}, 신임 단장 선임 발표
          </div>
          <div className="mt-1 text-white/75 font-bold text-sm sm:text-base">{gmLabel} · {season}시즌부터 프런트 운영 총괄</div>
        </div>
        {/* 뉴스 하단 자막 */}
        <div className="absolute inset-x-0 bottom-[calc(5vh+18px)] h-10 sm:h-12 flex items-stretch overflow-hidden" style={anim('cineFadeIn', 400, S2 + 700)}>
          <div className="shrink-0 px-3 sm:px-5 flex items-center text-white font-black text-xs sm:text-sm tracking-wider" style={{ background: c.primary }}>
            속보
          </div>
          <div className="flex-1 bg-white/95 overflow-hidden flex items-center">
            <div className="gm-move whitespace-nowrap text-slate-900 font-extrabold text-xs sm:text-sm" style={{ animation: 'gmTicker 9s linear infinite' }}>
              {Array.from({ length: 2 }, (_, i) => (
                <span key={i} className="px-6">
                  {clubName}, {gmLabel} 공식 선임 · {city} 연고 {clubName} 새 프런트 체제 출범 · {season} KBO 리그 · 홈구장 {stadiumName} ·
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. CONTRACT FINALIZED (계약서 · 도장) ────────────── */}
      <div className="absolute inset-0" style={{ ...sceneStyle(S3, S4), background: 'radial-gradient(ellipse at 50% 55%, #3b2a1c 0%, #120c08 75%)' }}>
        <div className="absolute inset-0 opacity-40" style={{ background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 1px, transparent 1px 7px)' }} />
        <div className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2" style={anim('cineFadeUp', 800, S3 + 100)}>
          <div className="relative w-[min(80vw,520px)] aspect-[4/3.1] bg-[#fbf8f1] rounded-sm shadow-[0_30px_70px_rgba(0,0,0,.6)] -rotate-2 px-[6%] py-[5%] text-slate-800">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 sm:w-12 sm:h-12">
                <TeamLogo teamId={teamId} size="lg" bare className="!w-full !h-full" />
              </div>
              <div className="text-right text-[9px] sm:text-[10px] font-bold text-slate-500">{season}. 01. 01</div>
            </div>
            <div className="mt-2 text-center">
              <div className="font-black text-[clamp(15px,2.4vw,22px)] tracking-tight">단장 선임 계약서</div>
              <div className="text-[10px] sm:text-xs font-bold italic text-slate-500">General Manager Contract</div>
            </div>
            <div className="mt-3 space-y-1.5 text-[10px] sm:text-xs">
              {[
                ['구단', clubName],
                ['직위', '단장 (General Manager)'],
                ['성명', gmLabel.replace(/ ?단장$/, '') || '신임 단장'],
                ['업무 개시', `${season}년 1월 1일`],
              ].map(([k, v]) => (
                <div key={k} className="flex gap-2 border-b border-dashed border-slate-300 pb-1">
                  <span className="w-14 shrink-0 font-bold text-slate-500">{k}</span>
                  <span className="font-extrabold truncate">{v}</span>
                </div>
              ))}
            </div>
            <div className="absolute left-[6%] bottom-[9%] w-[48%]">
              <div className="text-[9px] font-bold text-slate-500">서명</div>
              <div className="relative h-7 sm:h-9 border-b border-slate-500 overflow-hidden">
                <div
                  className="gm-move absolute left-0 top-0 h-full overflow-hidden whitespace-nowrap font-black italic text-[clamp(16px,2.6vw,24px)] text-[#1d3a8a]"
                  style={{ animation: `gmSign 900ms ease-out ${S3 + 700}ms both`, fontFamily: '"Brush Script MT", cursive' }}
                >
                  {gmLabel.replace(/ ?단장$/, '') || 'General Manager'}
                </div>
              </div>
            </div>
            {/* 펜 */}
            <div className="gm-move absolute left-[8%] bottom-[16%] w-[34%] h-2.5 rounded-full origin-left" style={{ animation: `gmPenMove 900ms ease-out ${S3 + 650}ms both` }}>
              <div className="w-full h-full rounded-full bg-gradient-to-r from-slate-900 via-slate-700 to-amber-500 shadow-lg" />
            </div>
            {/* 도장 */}
            <div className="absolute right-[7%] bottom-[8%]" style={anim('cineVsSlam', 450, S3 + 1500, 'cubic-bezier(.2,1.4,.4,1)')}>
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-[3px] border-red-600 flex items-center justify-center rotate-[-14deg] mix-blend-multiply">
                <div className="w-[84%] h-[84%] rounded-full border border-red-600 flex flex-col items-center justify-center text-red-600">
                  <span className="text-[8px] sm:text-[9px] font-black tracking-widest">{info.shortName}</span>
                  <span className="text-sm sm:text-base font-black leading-none">계약 완료</span>
                  <span className="text-[7px] sm:text-[8px] font-bold">{season}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute left-0 right-0 top-[12vh] text-center px-4" style={anim('cineFadeUp', 700, S3 + 1700)}>
          <div className="font-black italic text-white text-[clamp(26px,5vw,54px)] leading-none drop-shadow-[0_4px_20px_rgba(0,0,0,.7)]">CONTRACT FINALIZED</div>
          <div className="mt-1.5 text-white/85 font-bold text-sm sm:text-lg">새로운 도전이 시작됩니다</div>
        </div>
      </div>

      {/* ── 4. OUR HOME (홈구장 · 시즌 목표) ─────────────────── */}
      <div className="absolute inset-0" style={sceneStyle(S4, OPENING_MS, true)}>
        <div className="absolute inset-0 cine-move" style={{ animation: `cineKenBurnsIn ${OPENING_MS - S4 + 800}ms ease-out ${S4}ms both` }}>
          <CineImage src={stadiumImg} fallback={teamGrad} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/40" />
        <div className="absolute inset-x-0 bottom-[calc(5vh+40px)] px-[6vw] flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div style={anim('cineFadeUp', 700, S4 + 300)}>
            <div className="text-[11px] sm:text-sm font-black tracking-[0.4em]" style={{ color: c.bright }}>OUR HOME</div>
            <div className="mt-1 font-black text-white text-[clamp(26px,4.6vw,52px)] leading-tight drop-shadow-[0_4px_18px_rgba(0,0,0,.7)]">{stadiumName}</div>
            <div className="text-white/70 font-bold text-xs sm:text-sm mt-0.5">{city} · {clubName}의 홈</div>
          </div>
          <div
            className="self-start sm:self-auto rounded-lg border border-white/20 bg-black/55 backdrop-blur px-4 py-3 cine-blur"
            style={anim('cineCountUp', 600, S4 + 900)}
          >
            <div className="text-[10px] font-black tracking-[0.3em] text-white/60">SEASON GOAL</div>
            <div className="mt-0.5 text-white font-black text-base sm:text-xl flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: c.bright }} />
              {goal}
            </div>
            <div className="text-[10px] text-white/55 font-bold mt-0.5">{season}시즌 구단주 목표</div>
          </div>
        </div>
      </div>
    </SpringCampCineFrame>
  );
};

type Colors = ReturnType<typeof teamColors>;

/** 구단 본사 건물 (야간 · CSS 연출) */
const ClubHq: React.FC<{ teamId: CareerSave['playerTeamId']; colors: Colors; delayMs: number }> = ({ teamId, colors, delayMs }) => (
  <div className="absolute inset-0 overflow-hidden" style={{ background: 'linear-gradient(180deg, #0a1230 0%, #1b2752 55%, #2a2f4a 100%)' }}>
    <div className="absolute inset-0 cine-move" style={{ animation: `cineKenBurnsOut 3400ms ease-out ${delayMs}ms both` }}>
      {/* 배경 빌딩 */}
      {[8, 22, 70, 84].map((left, i) => (
        <div
          key={left}
          className="absolute bottom-[18%] bg-[#141b33]"
          style={{ left: `${left}%`, width: '11%', height: `${34 + (i % 2) * 12}%`, backgroundImage: 'repeating-linear-gradient(0deg, transparent 0 10px, rgba(255,214,140,.10) 10px 13px)' }}
        />
      ))}
      {/* 본사 건물 */}
      <div
        className="absolute left-[70%] -translate-x-1/2 bottom-[18%] w-[min(46vw,420px)] h-[40%] sm:h-[58%] rounded-t-sm"
        style={{
          background: 'linear-gradient(90deg, #1e2a4d 0%, #31406b 45%, #1a2442 100%)',
          boxShadow: `0 0 80px -10px ${colors.primary}66`,
        }}
      >
        <div
          className="gm-move absolute inset-[6%_7%_14%_7%]"
          style={{
            backgroundImage:
              'linear-gradient(90deg, rgba(10,16,32,.9) 1px, transparent 1px), linear-gradient(0deg, rgba(10,16,32,.9) 1px, transparent 1px), linear-gradient(180deg, rgba(255,226,170,.45), rgba(120,170,255,.25))',
            backgroundSize: '12.5% 7%, 12.5% 7%, 100% 100%',
            animation: 'gmWindowGlow 3s ease-in-out infinite',
          }}
        />
        {/* 구단 사인 */}
        <div className="absolute left-1/2 -translate-x-1/2 top-[-9%] w-[46%] aspect-square rounded-full bg-white/95 flex items-center justify-center p-[6%] shadow-[0_0_40px_rgba(255,255,255,.35)]">
          <TeamLogo teamId={teamId} size="xl" bare className="!w-full !h-full" />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[14%] flex items-center justify-center" style={{ background: colors.primary }}>
          <span className="text-white font-black text-[clamp(9px,1.3vw,14px)] tracking-[0.3em]">{teamEnglishName(teamId)}</span>
        </div>
      </div>
      {/* 지면 · 카메라 플래시 */}
      <div className="absolute inset-x-0 bottom-0 h-[18%] bg-gradient-to-b from-[#20263a] to-[#0b0e18]" />
      {[18, 36, 63, 81].map((left, i) => (
        <div
          key={left}
          className="gm-move absolute bottom-[12%] w-10 h-10 rounded-full bg-white blur-md"
          style={{ left: `${left}%`, animation: `gmFlash 1.4s ease-in-out ${delayMs + 600 + i * 330}ms 2 both` }}
        />
      ))}
    </div>
    <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/20 to-transparent" />
  </div>
);

/** 단장실 (도시 야경 창 · 책상 · 트로피 · 노트북) */
const GmOffice: React.FC<{ teamId: CareerSave['playerTeamId']; colors: Colors }> = ({ teamId, colors }) => (
  <div className="absolute inset-0 overflow-hidden" style={{ background: 'linear-gradient(180deg, #1a2140 0%, #3d3355 45%, #a86a4a 78%, #d9965a 100%)' }}>
    <div className="absolute inset-0 cine-move" style={{ animation: 'cineKenBurnsOut 5400ms ease-out 0ms both' }}>
      {/* 도시 스카이라인 */}
      <svg className="absolute inset-x-0 bottom-[28%] w-full h-[42%]" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M0 300 V190 H40 V150 H70 V200 H110 V120 H150 V170 H190 V90 H215 V60 H235 V90 H260 V180 H300 V140 H340 V210 H380 V110 H420 V160 H470 V70 H500 V40 H520 V70 H545 V170 H590 V130 H630 V200 H670 V100 H720 V150 H760 V80 H800 V190 H840 V140 H880 V200 H920 V120 H960 V170 H1000 V300 Z"
          fill="#141a33"
        />
        {Array.from({ length: 60 }, (_, i) => (
          <rect key={i} x={(i * 97) % 990} y={110 + ((i * 53) % 170)} width="4" height="6" fill="#ffd89a" opacity={0.35 + ((i * 7) % 5) / 10} />
        ))}
      </svg>
      {/* 창틀 */}
      <div className="absolute inset-x-0 top-0 bottom-[28%]" style={{ backgroundImage: 'linear-gradient(90deg, #0b0f1c 0 14px, transparent 14px)', backgroundSize: '25% 100%' }} />
      <div className="absolute inset-x-0 top-[44%] h-[10px] bg-[#0b0f1c]" />
      {/* 책상 */}
      <div className="absolute inset-x-0 bottom-0 h-[28%]" style={{ background: 'linear-gradient(180deg, #4a2e1d 0%, #2a1a10 100%)' }}>
        <div className="absolute inset-x-0 top-0 h-[6px] bg-[#6b4429]" />
      </div>
      {/* 노트북 */}
      <div className="absolute right-[14%] bottom-[24%] w-[min(26vw,280px)]">
        <div className="aspect-[16/10] rounded-t-md bg-[#0c111d] border-[6px] border-[#2b2f3a] flex items-center justify-center" style={{ boxShadow: `0 0 50px ${colors.primary}55` }}>
          <div className="w-[38%] aspect-square rounded-full bg-white/95 p-[4%] flex items-center justify-center">
            <TeamLogo teamId={teamId} size="lg" bare className="!w-full !h-full" />
          </div>
        </div>
        <div className="h-2.5 rounded-b-md bg-[#3a3f4b] -mx-[6%]" />
      </div>
      {/* 트로피 */}
      <svg className="absolute right-[44%] bottom-[25%] w-[min(8vw,80px)]" viewBox="0 0 60 90" aria-hidden="true">
        <defs>
          <linearGradient id="gmTrophy" x1="0" x2="1">
            <stop offset="0" stopColor="#b8862b" />
            <stop offset=".5" stopColor="#ffe08a" />
            <stop offset="1" stopColor="#a8741f" />
          </linearGradient>
        </defs>
        <path d="M12 6 H48 V22 C48 38 38 46 30 46 C22 46 12 38 12 22 Z" fill="url(#gmTrophy)" />
        <path d="M12 10 C2 10 2 28 14 30 M48 10 C58 10 58 28 46 30" fill="none" stroke="url(#gmTrophy)" strokeWidth="3.5" />
        <rect x="26" y="46" width="8" height="16" fill="url(#gmTrophy)" />
        <rect x="16" y="62" width="28" height="8" rx="1.5" fill="url(#gmTrophy)" />
        <rect x="12" y="70" width="36" height="12" rx="2" fill="#2a1a10" />
      </svg>
      {/* 구단 페넌트 */}
      <div
        className="absolute left-[56%] top-[8%] w-[min(10vw,110px)] aspect-[2/3]"
        style={{ background: `linear-gradient(180deg, ${colors.primary}, ${colors.secondary})`, clipPath: 'polygon(0 0, 100% 0, 100% 80%, 50% 100%, 0 80%)' }}
      >
        <div className="absolute inset-x-[16%] top-[14%] aspect-square rounded-full bg-white/95 p-[8%] flex items-center justify-center">
          <TeamLogo teamId={teamId} size="md" bare className="!w-full !h-full" />
        </div>
      </div>
    </div>
  </div>
);

/**
 * 단장 취임 흐름: 기존 취임 기자회견(공약 선택 · 기념 카드 저장) → 단장실 입장(WELCOME, GM)
 */
export const GmInaugurationFlow: React.FC<{ career: CareerSave; onComplete: () => void }> = ({ career, onComplete }) => {
  const [step, setStep] = useState<'press' | 'welcome'>('press');
  if (step === 'press') {
    return (
      <React.Suspense fallback={<div className="fixed inset-0 bg-black" />}>
        <GmInaugurationAnimation career={career} onComplete={() => setStep('welcome')} />
      </React.Suspense>
    );
  }
  return <GmAppointmentCinematic career={career} stage="welcome" onComplete={onComplete} />;
};
