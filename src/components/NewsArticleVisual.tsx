import React, { useEffect, useState } from 'react';
import { resolvePlayerPortraitSync } from '../engine/playerPortraitEngine';
import { ResolvedNewsVisual } from '../engine/newsVisualEngine';
import { MlbTeamLogo } from './MlbTeamLogo';
import { TeamLogo } from './TeamLogo';

interface NewsArticleVisualProps {
  visual: ResolvedNewsVisual;
  variant?: 'hero' | 'thumb';
  onSelectPlayer?: (playerId: string) => void;
}

const BADGE_TONE_CLASSES: Record<ResolvedNewsVisual['badgeTone'], string> = {
  amber: 'bg-amber-500/90 text-slate-950 border-amber-300/60',
  sky: 'bg-sky-600/90 text-white border-sky-300/50',
  emerald: 'bg-emerald-600/90 text-white border-emerald-300/50',
  rose: 'bg-rose-600/90 text-white border-rose-300/50',
  indigo: 'bg-indigo-600/90 text-white border-indigo-300/50',
  slate: 'bg-slate-800/90 text-slate-100 border-slate-500/50',
  team: 'team-accent-bg border-white/25',
};

/**
 * 스포츠 뉴스 기사 전용 포토·방송 그래픽 카드 컴포넌트
 * - 배경: 테마별 야구장/시상식/MLB/드래프트/프런트 고화질 WebP 사진
 * - 전경: 실존 선수 투명 컷아웃 · 구단 3D 구장 · 공식 트로피 · 구단 VS 매치업 · MLB 로고 자동 합성
 */
export const NewsArticleVisual: React.FC<NewsArticleVisualProps> = React.memo(
  ({ visual, variant = 'thumb', onSelectPlayer }) => {
    const isHero = variant === 'hero';
    const matchedPlayer = visual.matchedPlayer;
    const playerPortrait = matchedPlayer ? resolvePlayerPortraitSync(matchedPlayer) : null;
    const [portraitErr, setPortraitErr] = useState(false);

    useEffect(() => {
      setPortraitErr(false);
    }, [matchedPlayer?.id, visual.externalPortraitUrl, playerPortrait?.src]);

    const portraitSrc = matchedPlayer
      ? portraitErr
        ? playerPortrait!.fallbackSilhouetteSrc
        : playerPortrait!.src
      : !portraitErr
      ? visual.externalPortraitUrl
      : undefined;

    const portraitName = matchedPlayer?.name ?? visual.externalPortraitName ?? '선수';
    const isClickablePlayer = Boolean(matchedPlayer && onSelectPlayer);

    const containerClass = isHero
      ? 'relative w-full md:w-[340px] lg:w-[390px] h-[200px] sm:h-[225px] md:h-auto md:min-h-[220px] shrink-0 overflow-hidden rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-slate-950 select-none group'
      : 'relative w-full sm:w-[172px] md:w-[192px] h-[126px] sm:h-[112px] shrink-0 overflow-hidden rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-slate-950 select-none group';

    const handlePlayerClick = (e: React.MouseEvent) => {
      if (!isClickablePlayer || !matchedPlayer) return;
      e.stopPropagation();
      onSelectPlayer?.(matchedPlayer.id);
    };

    return (
      <div
        className={`${containerClass} ${isClickablePlayer ? 'cursor-pointer' : ''}`}
        onClick={isClickablePlayer ? handlePlayerClick : undefined}
        role={isClickablePlayer ? 'button' : undefined}
        tabIndex={isClickablePlayer ? 0 : undefined}
        onKeyDown={
          isClickablePlayer
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectPlayer?.(matchedPlayer!.id);
                }
              }
            : undefined
        }
        title={isClickablePlayer ? `${matchedPlayer!.name} 선수 프로필 보기` : visual.caption}
      >
        {/* 1. Editorial Photo Backdrop */}
        <img
          src={visual.backdropUrl}
          alt={visual.caption}
          loading={isHero ? 'eager' : 'lazy'}
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />

        {/* Subtle club-colored broadcast glow + vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 80% 25%, ${visual.accentHex}44 0%, transparent 58%), linear-gradient(180deg, rgba(2,6,23,0.34) 0%, rgba(2,6,23,0.12) 44%, rgba(2,6,23,0.86) 100%)`,
          }}
        />

        {/* 2. Foreground Subject Composition */}
        {visual.layout === 'award_trophy' && (
          <div className="absolute inset-0 flex items-end justify-center gap-2 px-3 pb-6 pt-7 pointer-events-none">
            {visual.trophyUrl && (
              <img
                src={visual.trophyUrl}
                alt="KBO 공식 트로피"
                loading={isHero ? 'eager' : 'lazy'}
                decoding="async"
                className={`${
                  isHero
                    ? portraitSrc
                      ? 'h-[126px] sm:h-[138px]'
                      : 'h-[144px] sm:h-[158px]'
                    : portraitSrc
                    ? 'h-[66px]'
                    : 'h-[76px]'
                } w-auto object-contain drop-shadow-[0_6px_14px_rgba(245,158,11,0.55)]`}
              />
            )}
            {portraitSrc && (
              <img
                src={portraitSrc}
                alt={portraitName}
                loading={isHero ? 'eager' : 'lazy'}
                decoding="async"
                onError={() => setPortraitErr(true)}
                className={`${
                  isHero ? 'h-[152px] sm:h-[168px]' : 'h-[86px]'
                } w-auto max-w-[54%] object-contain object-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,0.75)]`}
              />
            )}
          </div>
        )}

        {visual.layout === 'mlb_spotlight' && (
          <div className="absolute inset-0 flex items-end justify-center gap-3 px-3 pb-6 pt-7 pointer-events-none">
            {visual.mlbTeamName && (
              <div
                className={`self-center rounded-xl bg-white/95 dark:bg-slate-900/90 border border-white/60 shadow-lg flex items-center justify-center ${
                  isHero ? 'p-2.5' : 'p-1.5'
                }`}
              >
                <MlbTeamLogo teamName={visual.mlbTeamName} size={isHero ? 'lg' : 'md'} />
              </div>
            )}
            {portraitSrc && (
              <img
                src={portraitSrc}
                alt={portraitName}
                loading={isHero ? 'eager' : 'lazy'}
                decoding="async"
                onError={() => setPortraitErr(true)}
                className={`${
                  isHero ? 'h-[152px] sm:h-[170px]' : 'h-[86px]'
                } w-auto max-w-[54%] object-contain object-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,0.78)]`}
              />
            )}
            {!visual.mlbTeamName && !portraitSrc && visual.primaryTeamId && (
              <div className="self-center rounded-xl bg-white/90 p-2 shadow-lg">
                <TeamLogo teamId={visual.primaryTeamId} size={isHero ? 'lg' : 'md'} />
              </div>
            )}
          </div>
        )}

        {visual.layout === 'team_matchup' && visual.primaryTeamId && visual.secondaryTeamId && (
          <div className="absolute inset-0 flex items-center justify-center gap-2.5 sm:gap-3.5 px-3 pb-4 pt-4 pointer-events-none">
            <div
              className={`rounded-xl bg-white/95 dark:bg-slate-900/90 border border-white/60 shadow-lg flex items-center justify-center ${
                isHero ? 'p-2.5' : 'p-1.5'
              }`}
            >
              <TeamLogo teamId={visual.primaryTeamId} size={isHero ? 'lg' : 'sm'} />
            </div>
            <span
              className={`font-black tracking-wider text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] ${
                isHero ? 'text-base sm:text-lg px-2 py-0.5 rounded bg-black/45 border border-white/20' : 'text-[11px] px-1.5 py-0.5 rounded bg-black/50 border border-white/20'
              }`}
            >
              {visual.matchupConnector ?? 'VS'}
            </span>
            <div
              className={`rounded-xl bg-white/95 dark:bg-slate-900/90 border border-white/60 shadow-lg flex items-center justify-center ${
                isHero ? 'p-2.5' : 'p-1.5'
              }`}
            >
              <TeamLogo teamId={visual.secondaryTeamId} size={isHero ? 'lg' : 'sm'} />
            </div>
          </div>
        )}

        {visual.layout === 'stadium_showcase' && (
          <div className="absolute inset-0 flex items-center justify-center px-2 pb-5 pt-6 pointer-events-none">
            {visual.stadiumCutoutUrl ? (
              <img
                src={visual.stadiumCutoutUrl}
                alt={visual.caption}
                loading={isHero ? 'eager' : 'lazy'}
                decoding="async"
                className={`${
                  isHero ? 'max-h-[155px] sm:max-h-[172px] max-w-[90%]' : 'max-h-[82px] max-w-[88%]'
                } w-auto object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.85)] transition-transform duration-500 group-hover:scale-105`}
              />
            ) : visual.primaryTeamId ? (
              <div className="rounded-xl bg-white/95 p-2 shadow-lg">
                <TeamLogo teamId={visual.primaryTeamId} size={isHero ? 'lg' : 'md'} />
              </div>
            ) : null}
          </div>
        )}

        {visual.layout === 'player_spotlight' && (
          <div className="absolute inset-0 flex items-end justify-center px-3 pb-5 pt-5 pointer-events-none">
            {visual.primaryTeamId && isHero && (
              <div className="absolute left-4 bottom-8 opacity-20 scale-125">
                <TeamLogo teamId={visual.primaryTeamId} size="lg" />
              </div>
            )}
            {portraitSrc ? (
              <img
                src={portraitSrc}
                alt={portraitName}
                loading={isHero ? 'eager' : 'lazy'}
                decoding="async"
                onError={() => setPortraitErr(true)}
                className={`${
                  isHero ? 'h-[162px] sm:h-[180px]' : 'h-[92px]'
                } w-auto max-w-[78%] object-contain object-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,0.82)] transition-transform duration-500 group-hover:scale-105`}
              />
            ) : visual.primaryTeamId ? (
              <div className="self-center rounded-xl bg-white/95 p-2 shadow-lg">
                <TeamLogo teamId={visual.primaryTeamId} size={isHero ? 'lg' : 'md'} />
              </div>
            ) : null}
          </div>
        )}

        {visual.layout === 'league_emblem' && (
          <div className="absolute inset-0 flex items-center justify-center pb-4 pt-5 pointer-events-none">
            {visual.specialEmblemUrl ? (
              <div
                className={`rounded-xl bg-white/92 dark:bg-slate-900/85 border border-white/50 shadow-lg flex items-center justify-center ${
                  isHero ? 'p-3' : 'p-2'
                }`}
              >
                <img
                  src={visual.specialEmblemUrl}
                  alt={visual.specialEmblemAlt ?? 'KBO'}
                  loading={isHero ? 'eager' : 'lazy'}
                  decoding="async"
                  className={`${isHero ? 'h-14 sm:h-16' : 'h-9'} w-auto object-contain`}
                />
              </div>
            ) : visual.primaryTeamId ? (
              <div className={`rounded-xl bg-white/92 border border-white/50 shadow-lg ${isHero ? 'p-3' : 'p-2'}`}>
                <TeamLogo teamId={visual.primaryTeamId} size={isHero ? 'lg' : 'md'} />
              </div>
            ) : null}
          </div>
        )}

        {/* 3. Top-Left Editorial Category Badge */}
        <div className="absolute top-2 left-2 z-10 flex items-center gap-1">
          <span
            className={`px-1.5 py-0.5 rounded border text-[9px] sm:text-[10px] font-extrabold tracking-tight shadow-sm backdrop-blur-sm ${
              BADGE_TONE_CLASSES[visual.badgeTone]
            }`}
          >
            {visual.badgeLabel}
          </span>
        </div>

        {/* 4. Top-Right Club / Special Emblem Mini Badge */}
        <div className="absolute top-2 right-2 z-10 flex items-center gap-1">
          {visual.specialEmblemUrl && visual.layout !== 'league_emblem' && (
            <div className="w-6 h-6 rounded-full bg-white/95 shadow border border-white/70 flex items-center justify-center p-0.5">
              <img
                src={visual.specialEmblemUrl}
                alt={visual.specialEmblemAlt ?? '엠블럼'}
                className="w-full h-full object-contain"
              />
            </div>
          )}
          {visual.primaryTeamId &&
            visual.layout !== 'team_matchup' && (
              <div className="w-6 h-6 rounded-full bg-white/95 shadow border border-white/70 flex items-center justify-center p-0.5">
                <TeamLogo teamId={visual.primaryTeamId} size="xs" />
              </div>
            )}
          {visual.secondaryTeamId &&
            visual.layout === 'player_spotlight' && (
              <div className="w-6 h-6 rounded-full bg-white/95 shadow border border-white/70 flex items-center justify-center p-0.5">
                <TeamLogo teamId={visual.secondaryTeamId} size="xs" />
              </div>
            )}
        </div>

        {/* 5. Bottom Editorial Caption Bar */}
        <div className="absolute bottom-0 inset-x-0 z-10 px-2.5 py-1 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent">
          <div
            className={`font-bold text-slate-100 truncate drop-shadow ${
              isHero ? 'text-[11px]' : 'text-[10px]'
            }`}
          >
            {visual.caption}
          </div>
        </div>
      </div>
    );
  }
);
