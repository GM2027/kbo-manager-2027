import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { resolvePlayerPortraitSync } from '../engine/playerPortraitEngine';
import { ResolvedNewsVisual } from '../engine/newsVisualEngine';
import { MlbTeamLogo } from './MlbTeamLogo';
import { TeamLogo } from './TeamLogo';

interface NewsArticleVisualProps {
  visual: ResolvedNewsVisual;
  variant?: 'hero' | 'major' | 'thumb' | 'detail';
  onSelectPlayer?: (playerId: string) => void;
}

const BADGE_TONE_CLASSES: Record<ResolvedNewsVisual['badgeTone'], string> = {
  amber: 'bg-amber-500/95 text-slate-950 border-amber-300/70',
  sky: 'bg-sky-600/95 text-white border-sky-300/55',
  emerald: 'bg-emerald-600/95 text-white border-emerald-300/55',
  rose: 'bg-rose-600/95 text-white border-rose-300/55',
  indigo: 'bg-indigo-600/95 text-white border-indigo-300/55',
  slate: 'bg-slate-800/95 text-slate-100 border-slate-500/55',
  team: 'team-accent-bg border-white/25',
};

/**
 * 스포츠 뉴스 기사 전용 실사형 포토·레이어 합성 카드 컴포넌트
 * - 배경: 51종 16:9 1280x720 실사형 WebP 사진 (오류 시 default_news.webp → 레거시 → CSS 그라데이션 다단 폴백)
 * - 전경: 실존/가상 선수 투명 프로필 · 구단 로고(신규 창단 구단 커스텀 로고·색상 포함) · 트레이드 전/후 구단 · 계약 금액 · 트로피 동적 합성
 * - 중요도 3단계(normal / major / special) 차별 연출, 16:9 비율 엄수(PC/모바일 왜곡·찌그러짐 방지)
 */
export const NewsArticleVisual: React.FC<NewsArticleVisualProps> = React.memo(
  ({ visual, variant = 'thumb', onSelectPlayer }) => {
    const isHero = variant === 'hero';
    const isDetail = variant === 'detail';
    const isMajor = variant === 'major';
    const isLarge = isHero || isDetail || isMajor;
    const isSpecial = visual.importance === 'special';

    const matchedPlayer = visual.matchedPlayer;
    const playerPortrait = matchedPlayer ? resolvePlayerPortraitSync(matchedPlayer) : null;
    const [portraitErr, setPortraitErr] = useState(false);
    // 0: 51종 주 실사형 WebP, 1: default_news.webp, 2: 레거시 7종 WebP, 3: CSS 그라데이션
    const [bgFallbackStage, setBgFallbackStage] = useState<0 | 1 | 2 | 3>(0);

    useEffect(() => {
      setPortraitErr(false);
    }, [matchedPlayer?.id, visual.externalPortraitUrl, playerPortrait?.src]);

    useEffect(() => {
      setBgFallbackStage(0);
    }, [visual.backdropUrl, visual.fallbackBackdropUrl, visual.legacyBackdropUrl]);

    const currentBgSrc =
      bgFallbackStage === 0
        ? visual.backdropUrl
        : bgFallbackStage === 1
        ? visual.fallbackBackdropUrl
        : bgFallbackStage === 2
        ? visual.legacyBackdropUrl
        : undefined;

    const portraitSrc = matchedPlayer
      ? portraitErr
        ? playerPortrait!.fallbackSilhouetteSrc
        : playerPortrait!.src
      : !portraitErr
      ? visual.externalPortraitUrl
      : undefined;

    const portraitName = matchedPlayer?.name ?? visual.externalPortraitName ?? '선수';
    const isClickablePlayer = Boolean(matchedPlayer && onSelectPlayer);

    const frameBorderClass = isSpecial
      ? 'border-2 border-amber-400/80 dark:border-amber-400/75 shadow-[0_8px_28px_rgba(245,158,11,0.22)]'
      : visual.importance === 'major'
      ? 'border border-slate-300/90 dark:border-slate-600/90 shadow-sm'
      : 'border border-slate-200/80 dark:border-slate-700/80';

    const containerClass = isDetail
      ? `relative w-full aspect-video overflow-hidden rounded-xl ${frameBorderClass} bg-slate-950 select-none group`
      : isHero
      ? `relative w-full md:w-[390px] lg:w-[440px] aspect-video shrink-0 overflow-hidden rounded-xl ${frameBorderClass} bg-slate-950 select-none group`
      : isMajor
      ? `relative w-full sm:w-[240px] md:w-[272px] aspect-video shrink-0 overflow-hidden rounded-lg ${frameBorderClass} bg-slate-950 select-none group`
      : `relative w-full sm:w-[176px] md:w-[196px] aspect-video shrink-0 overflow-hidden rounded-lg ${frameBorderClass} bg-slate-950 select-none group`;

    const handlePlayerClick = (e: React.MouseEvent) => {
      if (!isClickablePlayer || !matchedPlayer) return;
      e.stopPropagation();
      onSelectPlayer?.(matchedPlayer.id);
    };

    const leftMatchTeamId =
      visual.matchupConnector === '→'
        ? visual.fromTeamId ?? visual.secondaryTeamId
        : visual.primaryTeamId;
    const rightMatchTeamId =
      visual.matchupConnector === '→'
        ? visual.toTeamId ?? visual.primaryTeamId
        : visual.secondaryTeamId;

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
        {/* 1. Photorealistic 16:9 Editorial Backdrop (with guaranteed fallback chain) */}
        {currentBgSrc ? (
          <img
            src={currentBgSrc}
            alt={visual.caption}
            loading={isHero || isDetail ? 'eager' : 'lazy'}
            decoding="async"
            onError={() =>
              setBgFallbackStage((prev) => (prev < 3 ? ((prev + 1) as 0 | 1 | 2 | 3) : 3))
            }
            className={`absolute inset-0 w-full h-full object-cover object-center ${
              isLarge ? 'transition-transform duration-500 group-hover:scale-[1.03]' : ''
            }`}
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(135deg, ${visual.accentHex}cc 0%, #0f172a 55%, ${
                visual.secondaryAccentHex ?? '#020617'
              } 100%)`,
            }}
          />
        )}

        {/* Subtle club-colored editorial vignette & special gold broadcast rim */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isSpecial
              ? `radial-gradient(circle at 82% 22%, rgba(251,191,36,0.30) 0%, transparent 52%), radial-gradient(circle at 18% 82%, ${visual.accentHex}55 0%, transparent 56%), linear-gradient(180deg, rgba(2,6,23,0.30) 0%, rgba(2,6,23,0.08) 46%, rgba(2,6,23,0.88) 100%)`
              : `radial-gradient(circle at 80% 25%, ${visual.accentHex}44 0%, transparent 58%), linear-gradient(180deg, rgba(2,6,23,0.32) 0%, rgba(2,6,23,0.10) 45%, rgba(2,6,23,0.84) 100%)`,
          }}
        />

        {/* Top club-signature color accent stripe for Major & Special news */}
        {(isSpecial || visual.importance === 'major') && (
          <div
            className="absolute top-0 inset-x-0 h-[3px] z-20 pointer-events-none"
            style={{
              background: isSpecial
                ? `linear-gradient(90deg, #f59e0b, #fde68a, ${visual.accentHex})`
                : visual.accentHex,
            }}
          />
        )}

        {/* 2. Foreground Dynamic Layer Composition (CSS/HTML composite, zero image regeneration) */}
        {visual.layout === 'award_trophy' && (
          <div className="absolute inset-0 flex items-end justify-end sm:justify-center gap-2.5 px-3 pb-6 pt-7 pointer-events-none">
            {visual.trophyUrl && (
              <img
                src={visual.trophyUrl}
                alt="KBO 공식 트로피"
                loading={isHero || isDetail ? 'eager' : 'lazy'}
                decoding="async"
                className={`${
                  isDetail
                    ? 'h-[62%]'
                    : isHero
                    ? portraitSrc
                      ? 'h-[58%]'
                      : 'h-[66%]'
                    : isMajor
                    ? 'h-[56%]'
                    : 'h-[54%]'
                } w-auto object-contain drop-shadow-[0_6px_14px_rgba(245,158,11,0.55)]`}
              />
            )}
            {portraitSrc && (
              <img
                src={portraitSrc}
                alt={portraitName}
                loading={isHero || isDetail ? 'eager' : 'lazy'}
                decoding="async"
                onError={() => setPortraitErr(true)}
                className={`${
                  isDetail ? 'h-[78%]' : isHero ? 'h-[74%]' : isMajor ? 'h-[70%]' : 'h-[68%]'
                } w-auto max-w-[52%] object-contain object-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,0.78)]`}
              />
            )}
            {visual.retiredUniformNumber !== undefined && (
              <div className="self-center px-3 py-1.5 rounded-lg bg-slate-950/80 border border-amber-400/70 text-amber-300 font-mono-stats font-black text-lg sm:text-2xl shadow-lg">
                No.{visual.retiredUniformNumber}
              </div>
            )}
          </div>
        )}

        {visual.layout === 'mlb_spotlight' && (
          <div className="absolute inset-0 flex items-end justify-center gap-3 px-3 pb-6 pt-7 pointer-events-none">
            {visual.mlbTeamName && (
              <div
                className={`self-center rounded-xl bg-white/95 dark:bg-slate-900/90 border border-white/60 shadow-lg flex items-center justify-center ${
                  isHero || isDetail ? 'p-2.5' : 'p-1.5'
                }`}
              >
                <MlbTeamLogo teamName={visual.mlbTeamName} size={isHero || isDetail ? 'lg' : 'md'} />
              </div>
            )}
            {portraitSrc && (
              <img
                src={portraitSrc}
                alt={portraitName}
                loading={isHero || isDetail ? 'eager' : 'lazy'}
                decoding="async"
                onError={() => setPortraitErr(true)}
                className={`${
                  isDetail ? 'h-[78%]' : isHero ? 'h-[74%]' : 'h-[68%]'
                } w-auto max-w-[54%] object-contain object-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,0.8)]`}
              />
            )}
            {!visual.mlbTeamName && !portraitSrc && visual.primaryTeamId && (
              <div className="self-center rounded-xl bg-white/92 p-2 shadow-lg">
                <TeamLogo teamId={visual.primaryTeamId} size={isHero || isDetail ? 'lg' : 'md'} />
              </div>
            )}
          </div>
        )}

        {visual.layout === 'team_matchup' && leftMatchTeamId && rightMatchTeamId && (
          <div className="absolute inset-0 flex items-center justify-center gap-2.5 sm:gap-3.5 px-3 pb-5 pt-5 pointer-events-none">
            <div
              className={`rounded-xl bg-white/95 dark:bg-slate-900/90 border border-white/65 shadow-lg flex items-center justify-center ${
                isDetail ? 'p-3' : isHero ? 'p-2.5' : 'p-1.5'
              }`}
            >
              <TeamLogo teamId={leftMatchTeamId} size={isHero || isDetail ? 'lg' : 'sm'} />
            </div>
            <span
              className={`font-black tracking-wider text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] ${
                isDetail || isHero
                  ? 'text-base sm:text-lg px-2.5 py-0.5 rounded bg-black/50 border border-white/25'
                  : 'text-[11px] px-1.5 py-0.5 rounded bg-black/55 border border-white/20'
              }`}
            >
              {visual.matchupConnector ?? 'VS'}
            </span>
            <div
              className={`rounded-xl bg-white/95 dark:bg-slate-900/90 border border-white/65 shadow-lg flex items-center justify-center ${
                isDetail ? 'p-3' : isHero ? 'p-2.5' : 'p-1.5'
              }`}
            >
              <TeamLogo teamId={rightMatchTeamId} size={isHero || isDetail ? 'lg' : 'sm'} />
            </div>
            {portraitSrc && (isHero || isDetail) && visual.matchupConnector === '→' && (
              <img
                src={portraitSrc}
                alt={portraitName}
                loading="eager"
                decoding="async"
                onError={() => setPortraitErr(true)}
                className="h-[72%] w-auto max-w-[30%] self-end object-contain object-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,0.82)] ml-1"
              />
            )}
          </div>
        )}

        {visual.layout === 'stadium_showcase' && (
          <div className="absolute inset-0 flex items-center justify-center px-2 pb-6 pt-6 pointer-events-none">
            {visual.stadiumCutoutUrl ? (
              <img
                src={visual.stadiumCutoutUrl}
                alt={visual.caption}
                loading={isHero || isDetail ? 'eager' : 'lazy'}
                decoding="async"
                className={`${
                  isDetail ? 'max-h-[72%] max-w-[85%]' : isHero ? 'max-h-[70%] max-w-[88%]' : 'max-h-[68%] max-w-[86%]'
                } w-auto object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.85)]`}
              />
            ) : visual.primaryTeamId ? (
              <div className="rounded-xl bg-white/95 p-2 shadow-lg">
                <TeamLogo teamId={visual.primaryTeamId} size={isHero || isDetail ? 'lg' : 'md'} />
              </div>
            ) : null}
          </div>
        )}

        {visual.layout === 'player_spotlight' && (
          <div className="absolute inset-0 flex items-end justify-end sm:justify-end pr-4 sm:pr-6 pb-5 pt-5 pointer-events-none">
            {visual.primaryTeamId && (isHero || isDetail) && (
              <div className="absolute left-4 bottom-8 opacity-25 scale-125">
                <TeamLogo teamId={visual.primaryTeamId} size="lg" />
              </div>
            )}
            {portraitSrc ? (
              <img
                src={portraitSrc}
                alt={portraitName}
                loading={isHero || isDetail ? 'eager' : 'lazy'}
                decoding="async"
                onError={() => setPortraitErr(true)}
                className={`${
                  isDetail ? 'h-[82%]' : isHero ? 'h-[78%]' : isMajor ? 'h-[74%]' : 'h-[72%]'
                } w-auto max-w-[66%] object-contain object-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,0.84)]`}
              />
            ) : visual.primaryTeamId ? (
              <div className="self-center mx-auto rounded-xl bg-white/95 p-2 shadow-lg">
                <TeamLogo teamId={visual.primaryTeamId} size={isHero || isDetail ? 'lg' : 'md'} />
              </div>
            ) : null}
          </div>
        )}

        {visual.layout === 'league_emblem' && (
          <div className="absolute inset-0 flex items-center justify-end pr-5 sm:pr-7 pb-5 pt-5 pointer-events-none">
            {visual.primaryTeamId ? (
              <div
                className={`rounded-2xl bg-white/95 dark:bg-slate-900/90 border-2 shadow-xl flex items-center justify-center ${
                  isDetail ? 'p-4' : isHero ? 'p-3' : 'p-2'
                }`}
                style={{ borderColor: `${visual.accentHex}cc` }}
              >
                <TeamLogo teamId={visual.primaryTeamId} size={isDetail ? 'xl' : isHero ? 'lg' : 'md'} />
              </div>
            ) : visual.specialEmblemUrl ? (
              <div
                className={`rounded-xl bg-white/92 dark:bg-slate-900/85 border border-white/50 shadow-lg flex items-center justify-center ${
                  isHero || isDetail ? 'p-3' : 'p-2'
                }`}
              >
                <img
                  src={visual.specialEmblemUrl}
                  alt={visual.specialEmblemAlt ?? 'KBO'}
                  loading={isHero || isDetail ? 'eager' : 'lazy'}
                  decoding="async"
                  className={`${isHero || isDetail ? 'h-14 sm:h-16' : 'h-8'} w-auto object-contain`}
                />
              </div>
            ) : null}
          </div>
        )}

        {/* 3. Top-Left Editorial Category + Special Indicator Badges */}
        <div className="absolute top-2 left-2 z-10 flex flex-wrap items-center gap-1 max-w-[75%]">
          {isSpecial && (
            <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 border border-amber-200 text-[9px] sm:text-[10px] font-black tracking-tight shadow inline-flex items-center gap-0.5">
              <Sparkles className="w-2.5 h-2.5 shrink-0" />
              <span>SPECIAL</span>
            </span>
          )}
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
          {visual.primaryTeamId && visual.layout !== 'team_matchup' && visual.layout !== 'league_emblem' && (
            <div className="w-6 h-6 rounded-full bg-white/95 shadow border border-white/70 flex items-center justify-center p-0.5">
              <TeamLogo teamId={visual.primaryTeamId} size="xs" />
            </div>
          )}
        </div>

        {/* 5. Bottom-Left Contract / Record Highlight Callout Pill (Major & Special only) */}
        {(isLarge || isSpecial) && (visual.contractSummary || visual.recordHighlight) && (
          <div className="absolute left-2.5 bottom-7 z-10 flex flex-wrap gap-1 max-w-[65%] pointer-events-none">
            {visual.contractSummary && (
              <span className="px-2 py-0.5 rounded bg-emerald-600/95 text-white border border-emerald-300/60 text-[10px] sm:text-[11px] font-mono-stats font-black shadow">
                {visual.contractSummary}
              </span>
            )}
            {visual.recordHighlight && (
              <span className="px-2 py-0.5 rounded bg-amber-500/95 text-slate-950 border border-amber-200/70 text-[10px] sm:text-[11px] font-extrabold shadow">
                {visual.recordHighlight}
              </span>
            )}
          </div>
        )}

        {/* 6. Bottom Editorial Caption Bar */}
        <div className="absolute bottom-0 inset-x-0 z-10 px-2.5 py-1 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent">
          <div
            className={`font-bold text-slate-100 truncate drop-shadow ${
              isHero || isDetail ? 'text-[11px]' : 'text-[10px]'
            }`}
          >
            {visual.caption}
          </div>
        </div>
      </div>
    );
  }
);
