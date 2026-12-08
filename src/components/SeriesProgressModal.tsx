import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CloudRain, FastForward, Flame, Radio, Sparkles, Sun, Wind } from 'lucide-react';
import { KBO_TEAMS } from '../data/kboTeams';
import { GameRecord, TeamId } from '../types/kbo';
import { classifyGameHighlights } from '../utils/gameHighlights';
import { AnimatedNumber } from './AnimatedNumber';
import { TeamLogo } from './TeamLogo';

interface SeriesProgressModalProps {
  title: string;
  games: GameRecord[];
  playerTeamId: TeamId;
  allowSweepBanner?: boolean;
  onComplete: () => void;
}

const RAIN_DROPS = Array.from({ length: 20 }, (_, i) => ({
  left: `${(i * 17 + 4) % 96}%`,
  delay: `${((i * 13) % 10) * 0.08}s`,
  dur: `${0.55 + ((i * 7) % 5) * 0.09}s`,
}));

const WIND_STREAKS = Array.from({ length: 8 }, (_, i) => ({
  top: `${12 + i * 11}%`,
  delay: `${(i % 4) * 0.25}s`,
  width: `${46 + (i % 3) * 28}px`,
}));

const VICTORY_SPARKS = Array.from({ length: 14 }, (_, i) => ({
  left: `${8 + ((i * 23) % 84)}%`,
  top: `${10 + ((i * 19) % 45)}%`,
  delay: `${(i % 5) * 0.1}s`,
  color: i % 3 === 0 ? '#FACC15' : i % 3 === 1 ? '#38BDF8' : '#FB923C',
}));

export const SeriesProgressModal: React.FC<SeriesProgressModalProps> = ({
  title,
  games,
  playerTeamId,
  allowSweepBanner = false,
  onComplete,
}) => {
  const [revealedCount, setRevealedCount] = useState(1);

  useEffect(() => {
    setRevealedCount(1);
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 2; i <= games.length; i++) {
      timers.push(setTimeout(() => setRevealedCount(i), (i - 1) * 380));
    }
    const autoCloseMs = Math.max(1050, games.length * 400 + 620);
    timers.push(setTimeout(() => onComplete(), autoCloseMs));
    return () => timers.forEach(clearTimeout);
  }, [games, onComplete]);

  const myClubColor = KBO_TEAMS[playerTeamId]?.primaryColor ?? '#EA580C';

  const hasPlayerGames = useMemo(
    () => games.some((g) => g.homeTeam === playerTeamId || g.awayTeam === playerTeamId),
    [games, playerTeamId]
  );

  const { wins, losses, draws, totalMyRuns, totalOppRuns } = useMemo(() => {
    let w = 0;
    let l = 0;
    let d = 0;
    let myR = 0;
    let oppR = 0;
    for (const g of games.slice(0, revealedCount)) {
      const isHome = g.homeTeam === playerTeamId;
      const isAway = g.awayTeam === playerTeamId;
      if (!isHome && !isAway) continue;
      const myScore = isHome ? g.homeRuns : g.awayRuns;
      const oppScore = isHome ? g.awayRuns : g.homeRuns;
      myR += myScore;
      oppR += oppScore;
      if (myScore > oppScore) w++;
      else if (myScore < oppScore) l++;
      else d++;
    }
    return { wins: w, losses: l, draws: d, totalMyRuns: myR, totalOppRuns: oppR };
  }, [games, revealedCount, playerTeamId]);

  const latestGame = games[Math.min(revealedCount - 1, games.length - 1)];
  const latestWeather = latestGame?.weather;
  const weatherCond = latestWeather?.condition ?? '';
  const isRainy = /비|우천|소나기/.test(weatherCond);
  const isWindy = !isRainy && ((latestWeather?.windKmh ?? 0) >= 18 || /강풍|바람/.test(weatherCond));
  const isDome = weatherCond === '돔구장';

  const latestWon = useMemo(() => {
    if (!latestGame) return false;
    const isHome = latestGame.homeTeam === playerTeamId;
    const isAway = latestGame.awayTeam === playerTeamId;
    if (!isHome && !isAway) return false;
    return isHome ? latestGame.homeRuns > latestGame.awayRuns : latestGame.awayRuns > latestGame.homeRuns;
  }, [latestGame, playerTeamId]);

  const isSeriesSweep =
    allowSweepBanner &&
    hasPlayerGames &&
    revealedCount === games.length &&
    games.length >= 2 &&
    wins === games.length &&
    losses === 0 &&
    draws === 0;
  const rivalryGame = games.find((g) => g.isRivalryGame);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 bg-slate-950/78 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: -8 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-xl rounded-xl border border-slate-700/90 bg-slate-950 text-white shadow-2xl overflow-hidden"
        style={{
          boxShadow: latestWon
            ? `0 22px 60px -12px ${myClubColor}66, 0 0 0 1px ${myClubColor}55`
            : '0 22px 60px -12px rgba(0,0,0,0.8)',
        }}
      >
        {/* Dynamic Weather & Stadium Ambient Backdrop */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
          {/* Club color ambient glow top-left */}
          <div
            className="absolute -top-16 -left-16 w-72 h-72 rounded-full blur-3xl opacity-25 transition-colors duration-500"
            style={{ backgroundColor: myClubColor }}
          />
          {isDome && (
            <>
              <div className="absolute -top-10 left-1/4 w-28 h-56 bg-gradient-to-b from-sky-300/18 to-transparent rotate-12" />
              <div className="absolute -top-10 right-1/4 w-28 h-56 bg-gradient-to-b from-sky-300/18 to-transparent -rotate-12" />
            </>
          )}
          {isRainy &&
            RAIN_DROPS.map((drop, idx) => (
              <span
                key={idx}
                className="kbo-weather-rain-drop"
                style={{
                  left: drop.left,
                  animationDelay: drop.delay,
                  animationDuration: drop.dur,
                }}
              />
            ))}
          {isWindy &&
            WIND_STREAKS.map((st, idx) => (
              <span
                key={idx}
                className="kbo-weather-wind-streak"
                style={{
                  top: st.top,
                  width: st.width,
                  animationDelay: st.delay,
                }}
              />
            ))}
          {/* Victory Mini Firework Sparkles */}
          {(latestWon || isSeriesSweep) &&
            VICTORY_SPARKS.map((sp, idx) => (
              <span
                key={`${revealedCount}-${idx}`}
                className="kbo-victory-spark"
                style={{
                  left: sp.left,
                  top: sp.top,
                  backgroundColor: sp.color,
                  animationDelay: sp.delay,
                }}
              />
            ))}
        </div>

        {/* Broadcast LED Header */}
        <div
          className="relative z-10 px-5 py-3.5 flex items-center justify-between gap-2 border-b border-white/10"
          style={{
            background: rivalryGame
              ? 'linear-gradient(110deg, #BE123C 0%, #EA580C 60%, #0F172A 100%)'
              : `linear-gradient(110deg, ${myClubColor} 0%, #0F172A 82%)`,
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Radio className="w-4 h-4 shrink-0 animate-pulse" />
            <span className="text-xs font-extrabold tracking-wide truncate">
              {rivalryGame
                ? `${rivalryGame.rivalryName ?? '라이벌전'} 중계${
                    rivalryGame.rivalryIntensity ? ` · 열기 ${rivalryGame.rivalryIntensity}` : ''
                  }`
                : 'KBO LIVE SCOREBOARD BROADCAST'}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {latestWeather && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/30 text-[10px] font-mono-stats text-slate-100">
                {isRainy ? (
                  <CloudRain className="w-3 h-3 text-sky-300" />
                ) : isWindy ? (
                  <Wind className="w-3 h-3 text-teal-300" />
                ) : (
                  <Sun className="w-3 h-3 text-amber-300" />
                )}
                <span>
                  {latestWeather.condition} {latestWeather.tempC}°C
                </span>
              </span>
            )}
            <span className="text-xs font-mono-stats font-black bg-black/35 border border-white/15 px-2.5 py-0.5 rounded">
              {hasPlayerGames ? (
                <>
                  <AnimatedNumber value={wins} durationMs={260} />승{' '}
                  <AnimatedNumber value={losses} durationMs={260} />패
                  {draws > 0 ? ` ${draws}무` : ''}
                </>
              ) : (
                '타 구단 중계'
              )}
            </span>
          </div>
        </div>

        <div className="relative z-10 p-5 space-y-3">
          {/* Title + LED Total Runs Ticker */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-extrabold text-slate-100">{title}</div>
              {rivalryGame?.rivalryEffectNote && (
                <div className="text-[11px] font-mono-stats text-rose-300 mt-0.5">
                  라이벌 효과 발동: {rivalryGame.rivalryEffectNote}
                </div>
              )}
            </div>
            <div className="px-2.5 py-1 rounded bg-slate-900/90 border border-slate-700/80 text-right shrink-0">
              <div className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                {hasPlayerGames ? 'SERIES RUNS' : 'FINAL SCORE'}
              </div>
              <div className="text-xs font-mono-stats font-black text-amber-300">
                {hasPlayerGames ? (
                  <>
                    득 <AnimatedNumber value={totalMyRuns} durationMs={260} /> · 실{' '}
                    <AnimatedNumber value={totalOppRuns} durationMs={260} />
                  </>
                ) : latestGame ? (
                  <>
                    {KBO_TEAMS[latestGame.awayTeam].shortName} {latestGame.awayRuns} : {latestGame.homeRuns}{' '}
                    {KBO_TEAMS[latestGame.homeTeam].shortName}
                  </>
                ) : (
                  '—'
                )}
              </div>
            </div>
          </div>

          {/* Series Sweep Flash Banner */}
          {isSeriesSweep && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/25 via-orange-500/25 to-amber-500/25 border border-amber-400/50 flex items-center justify-center gap-2 text-xs font-black text-amber-200"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>
                {games.length}연전 완벽 스윕! ({wins}승 0패 · 득실차 +{totalMyRuns - totalOppRuns})
              </span>
              <Flame className="w-3.5 h-3.5 text-orange-400" />
            </motion.div>
          )}

          {/* Game-by-Game LED Scoreboard Cards */}
          <div className="space-y-2">
            <AnimatePresence initial={false}>
              {games.slice(0, revealedCount).map((g, idx) => {
                const isHome = g.homeTeam === playerTeamId;
                const isAway = g.awayTeam === playerTeamId;
                const isPlayerInGame = isHome || isAway;
                const myScore = isHome ? g.homeRuns : g.awayRuns;
                const oppScore = isHome ? g.awayRuns : g.homeRuns;
                const outcome: 'W' | 'L' | 'D' | 'N' = !isPlayerInGame
                  ? 'N'
                  : myScore > oppScore
                    ? 'W'
                    : myScore < oppScore
                      ? 'L'
                      : 'D';
                const highlights = classifyGameHighlights(g, playerTeamId);
                return (
                  <motion.div
                    key={g.id}
                    initial={{ opacity: 0, x: -18, scale: 0.98 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className={`p-3 rounded-lg border transition-colors ${
                      outcome === 'W'
                        ? 'border-emerald-500/40 bg-gradient-to-r from-slate-900/95 via-emerald-950/25 to-slate-900/95'
                        : outcome === 'L'
                          ? 'border-rose-500/30 bg-slate-900/90'
                          : 'border-slate-700 bg-slate-900/90'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs font-mono-stats text-slate-400 shrink-0">
                        <span className="font-bold text-orange-400">G{idx + 1}</span>
                        <span>{g.date.slice(5)}</span>
                      </div>

                      <div className="flex items-center gap-3 flex-1 justify-center">
                        <div className="flex items-center gap-1.5 min-w-[78px] justify-end">
                          <span
                            className={`text-xs font-bold ${
                              g.awayTeam === playerTeamId ? 'text-orange-400' : 'text-slate-200'
                            }`}
                          >
                            {KBO_TEAMS[g.awayTeam].shortName}
                          </span>
                          <TeamLogo teamId={g.awayTeam} size="xs" />
                        </div>

                        <div className="font-mono-stats text-base font-black tracking-wider px-3 py-0.5 rounded bg-black/70 border border-slate-700 text-amber-300 shadow-inner">
                          <AnimatedNumber value={g.awayRuns} durationMs={260} /> :{' '}
                          <AnimatedNumber value={g.homeRuns} durationMs={260} />
                        </div>

                        <div className="flex items-center gap-1.5 min-w-[78px]">
                          <TeamLogo teamId={g.homeTeam} size="xs" />
                          <span
                            className={`text-xs font-bold ${
                              g.homeTeam === playerTeamId ? 'text-orange-400' : 'text-slate-200'
                            }`}
                          >
                            {KBO_TEAMS[g.homeTeam].shortName}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`min-w-7 h-7 px-1.5 rounded font-mono-stats text-xs font-black flex items-center justify-center shrink-0 shadow-sm ${
                          outcome === 'W'
                            ? 'bg-emerald-600 text-white'
                            : outcome === 'L'
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-700 text-slate-200'
                        }`}
                      >
                        {outcome === 'W'
                          ? '승'
                          : outcome === 'L'
                            ? '패'
                            : outcome === 'D'
                              ? '무'
                              : g.isDraw
                                ? '무'
                                : `${KBO_TEAMS[g.winner as TeamId]?.shortName ?? g.winner} 승`}
                      </span>
                    </div>

                    {/* Mini LED Boxscore Strip (Hits / Errors / Special Highlights) */}
                    {(g.awayHits !== null || highlights.length > 0) && (
                      <div className="mt-1.5 pt-1.5 border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-stats text-slate-400">
                        <span>
                          {g.awayHits !== null && g.homeHits !== null
                            ? `안타 ${g.awayHits}:${g.homeHits} · 실책 ${g.awayErrors ?? 0}:${g.homeErrors ?? 0}`
                            : ''}
                        </span>
                        {highlights.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1">
                            {highlights.map((tag) => (
                              <span
                                key={tag}
                                className="px-1.5 py-0.2 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200 font-bold"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <div className="pt-2 flex items-center justify-between gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <motion.div
                className="h-full"
                style={{ backgroundColor: myClubColor }}
                initial={{ width: '0%' }}
                animate={{
                  width: `${Math.round((revealedCount / Math.max(1, games.length)) * 100)}%`,
                }}
                transition={{ duration: 0.25 }}
              />
            </div>
            <button
              type="button"
              onClick={onComplete}
              className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 shrink-0"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>결과 바로 보기</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
