import React, { useMemo, useState } from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import { getActiveTeamIds, KBO_TEAMS } from '../data/kboTeams';
import { CareerSave, TeamId } from '../types/kbo';

interface SeasonTrendsChartProps {
  career: CareerSave;
}

interface RankCheckpoint {
  round: number;
  ranks: Record<TeamId, number>;
}

interface MarginPoint {
  gameNo: number;
  date: string;
  margin: number;
  wins: number;
  losses: number;
  draws: number;
}

interface MonthSplitRow {
  monthKey: string;
  label: string;
  wins: number;
  losses: number;
  draws: number;
  pct: number;
}

export const SeasonTrendsChart: React.FC<SeasonTrendsChartProps> = ({ career }) => {
  const [chartMode, setChartMode] = useState<'rank' | 'margin'>('rank');
  const [focusedTeam, setFocusedTeam] = useState<TeamId | null>(null);

  const myTeam = career.playerTeamId;
  const activeTeams = useMemo(() => getActiveTeamIds(career), [career]);
  const rankSpan = Math.max(1, activeTeams.length - 1);

  const { rankCheckpoints, marginPoints, monthSplits } = useMemo(() => {
    const regGames = career.gamesLedger.filter((g) => !g.isPostseason);
    if (regGames.length === 0) {
      return {
        rankCheckpoints: [] as RankCheckpoint[],
        marginPoints: [] as MarginPoint[],
        monthSplits: [] as MonthSplitRow[],
      };
    }

    // Group regular games by round number
    const byRound = new Map<number, typeof regGames>();
    for (const g of regGames) {
      const arr = byRound.get(g.round) ?? [];
      arr.push(g);
      byRound.set(g.round, arr);
    }
    const sortedRounds = [...byRound.keys()].sort((a, b) => a - b);

    const rec: Record<TeamId, { w: number; l: number; d: number }> = {} as Record<
      TeamId,
      { w: number; l: number; d: number }
    >;
    for (const tid of activeTeams) rec[tid] = { w: 0, l: 0, d: 0 };

    const checkpoints: RankCheckpoint[] = [];
    const margins: MarginPoint[] = [];
    const monthMap = new Map<string, { w: number; l: number; d: number }>();
    let myGameNo = 0;

    const totalRounds = sortedRounds.length;
    const step = totalRounds > 60 ? 3 : totalRounds > 25 ? 2 : 1;

    sortedRounds.forEach((rd, idx) => {
      const games = byRound.get(rd) ?? [];
      for (const g of games) {
        if (g.isDraw || g.winner === '무승부' || g.loser === '무승부') {
          rec[g.awayTeam].d += 1;
          rec[g.homeTeam].d += 1;
        } else if (g.winner && g.loser) {
          rec[g.winner].w += 1;
          rec[g.loser].l += 1;
        }

        if (g.awayTeam === myTeam || g.homeTeam === myTeam) {
          myGameNo += 1;
          const m = rec[myTeam];
          margins.push({
            gameNo: myGameNo,
            date: g.date,
            margin: m.w - m.l,
            wins: m.w,
            losses: m.l,
            draws: m.d,
          });
          const rawMonth = Number((g.date ?? '').split('-')[1] ?? 4);
          const mKey = rawMonth <= 4 ? '03-04' : rawMonth >= 9 ? '09-10' : String(rawMonth).padStart(2, '0');
          const curM = monthMap.get(mKey) ?? { w: 0, l: 0, d: 0 };
          const isDrawGame = g.isDraw || g.winner === '무승부' || g.loser === '무승부';
          if (isDrawGame) curM.d += 1;
          else if (g.winner === myTeam) curM.w += 1;
          else curM.l += 1;
          monthMap.set(mKey, curM);
        }
      }

      const isSample = idx === 0 || idx === totalRounds - 1 || (idx + 1) % step === 0;
      if (isSample) {
        const ordered = [...activeTeams].sort((a, b) => {
          const da = rec[a].w + rec[a].l;
          const db = rec[b].w + rec[b].l;
          const pa = da > 0 ? rec[a].w / da : 0.5;
          const pb = db > 0 ? rec[b].w / db : 0.5;
          return pb - pa || rec[b].w - rec[a].w;
        });
        const ranks = {} as Record<TeamId, number>;
        ordered.forEach((tid, rIdx) => {
          ranks[tid] = rIdx + 1;
        });
        checkpoints.push({ round: idx + 1, ranks });
      }
    });

    const monthOrder: { key: string; label: string }[] = [
      { key: '03-04', label: '3~4월' },
      { key: '05', label: '5월' },
      { key: '06', label: '6월' },
      { key: '07', label: '7월' },
      { key: '08', label: '8월' },
      { key: '09-10', label: '9~10월' },
    ];
    const splits: MonthSplitRow[] = monthOrder
      .filter((m) => monthMap.has(m.key))
      .map((m) => {
        const s = monthMap.get(m.key)!;
        const denom = s.w + s.l;
        return {
          monthKey: m.key,
          label: m.label,
          wins: s.w,
          losses: s.l,
          draws: s.d,
          pct: denom > 0 ? s.w / denom : 0.5,
        };
      });

    return {
      rankCheckpoints: checkpoints,
      marginPoints: margins,
      monthSplits: splits,
    };
  }, [career.gamesLedger, myTeam, activeTeams]);

  if (rankCheckpoints.length < 2) {
    return null;
  }

  const activeHighlight = focusedTeam ?? myTeam;

  // SVG layout dimensions
  const W = 760;
  const H = 250;
  const padL = 36;
  const padR = 56;
  const padT = 18;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const latestCheckpoint = rankCheckpoints[rankCheckpoints.length - 1];

  // Win-margin scale
  const maxAbsMargin = Math.max(
    6,
    ...marginPoints.map((m) => Math.abs(m.margin))
  );
  const peakMargin = marginPoints.reduce((mx, m) => Math.max(mx, m.margin), 0);
  const lowMargin = marginPoints.reduce((mn, m) => Math.min(mn, m.margin), 0);
  const curMargin = marginPoints[marginPoints.length - 1]?.margin ?? 0;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {chartMode === 'rank' ? (
            <TrendingUp className="w-4 h-4 team-accent-text" />
          ) : (
            <BarChart3 className="w-4 h-4 team-accent-text" />
          )}
          <div>
            <div className="text-sm font-extrabold">
              {chartMode === 'rank'
                ? `${career.season} KBO ${activeTeams.length}구단 순위 변동 추이`
                : `${KBO_TEAMS[myTeam].shortName} 승패 마진(+/-) · 월별 승률 추이`}
            </div>
            <p className="text-[11px] text-slate-500">
              {chartMode === 'rank'
                ? '하단 구단 뱃지를 클릭하면 해당 구단의 시즌 순위 곡선을 강조할 수 있습니다 (점선: 가을야구 5위 마지노선).'
                : `최고 마진 ${peakMargin >= 0 ? `+${peakMargin}` : peakMargin} · 최저 ${lowMargin >= 0 ? `+${lowMargin}` : lowMargin} · 현재 ${curMargin >= 0 ? `+${curMargin}` : curMargin}`}
            </p>
          </div>
        </div>

        <div className="inline-flex rounded border border-slate-300 dark:border-slate-700 overflow-hidden text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setChartMode('rank')}
            className={`px-3 py-1 cursor-pointer ${
              chartMode === 'rank'
                ? 'bg-orange-600 text-white'
                : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300'
            }`}
          >
            {activeTeams.length}구단 순위 추이
          </button>
          <button
            type="button"
            onClick={() => setChartMode('margin')}
            className={`px-3 py-1 cursor-pointer ${
              chartMode === 'margin'
                ? 'bg-orange-600 text-white'
                : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300'
            }`}
          >
            승패 마진 · 월별 성적
          </button>
        </div>
      </div>

      {chartMode === 'rank' ? (
        <div className="space-y-2.5">
          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[540px] h-auto select-none">
              {/* Horizontal rank gridlines (1..10) */}
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rk) => {
                const y = padT + ((rk - 1) / 9) * plotH;
                return (
                  <g key={rk}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={W - padR}
                      y2={y}
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-800"
                      strokeWidth={rk === 1 || rk === 10 ? 1 : 0.7}
                    />
                    <text
                      x={padL - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      className="fill-slate-400 text-[9px] font-mono-stats"
                    >
                      {rk}위
                    </text>
                  </g>
                );
              })}

              {/* 5th-place Postseason Cutline */}
              {(() => {
                const cutY = padT + (4.5 / 9) * plotH;
                return (
                  <line
                    x1={padL}
                    y1={cutY}
                    x2={W - padR}
                    y2={cutY}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    strokeWidth={1.3}
                    opacity={0.75}
                  />
                );
              })()}

              {/* Team polylines (draw highlighted team last so it sits on top) */}
              {[...activeTeams]
                .sort((a, b) => (a === activeHighlight ? 1 : b === activeHighlight ? -1 : 0))
                .map((tid) => {
                  const isFocus = tid === activeHighlight;
                  const pts = rankCheckpoints
                    .map((cp, i) => {
                      const x =
                        padL +
                        (i / Math.max(1, rankCheckpoints.length - 1)) * plotW;
                      const y = padT + (((cp.ranks[tid] ?? activeTeams.length) - 1) / rankSpan) * plotH;
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    })
                    .join(' ');
                  const lastRank = latestCheckpoint.ranks[tid] ?? activeTeams.length;
                  const lastY = padT + ((lastRank - 1) / rankSpan) * plotH;
                  const color = KBO_TEAMS[tid].primaryColor || '#f97316';

                  return (
                    <g key={tid}>
                      <polyline
                        fill="none"
                        stroke={color}
                        strokeWidth={isFocus ? 3.2 : 1.4}
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        opacity={isFocus ? 1 : 0.28}
                        points={pts}
                      />
                      <circle
                        cx={W - padR}
                        cy={lastY}
                        r={isFocus ? 4 : 2.3}
                        fill={color}
                        opacity={isFocus ? 1 : 0.45}
                      />
                      <text
                        x={W - padR + 7}
                        y={lastY + 3.2}
                        className="text-[9px] font-bold"
                        fill={isFocus ? color : '#94a3b8'}
                        opacity={isFocus ? 1 : 0.7}
                      >
                        {KBO_TEAMS[tid].shortName}
                      </text>
                    </g>
                  );
                })}

              {/* X-axis round labels (deduplicated & aligned to exact plotted index) */}
              {Array.from(
                new Set(
                  [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
                    Math.min(
                      rankCheckpoints.length - 1,
                      Math.round(ratio * (rankCheckpoints.length - 1))
                    )
                  )
                )
              ).map((idx) => {
                const cp = rankCheckpoints[idx];
                const x = padL + (idx / Math.max(1, rankCheckpoints.length - 1)) * plotW;
                return (
                  <text
                    key={`rank-tick-${idx}`}
                    x={x}
                    y={H - 6}
                    textAnchor="middle"
                    className="fill-slate-400 text-[9px] font-mono-stats"
                  >
                    {cp.round}G
                  </text>
                );
              })}
            </svg>
          </div>

          {/* Interactive Team Selector Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {activeTeams.map((tid) => {
              const isFocus = tid === activeHighlight;
              const rank = latestCheckpoint.ranks[tid];
              return (
                <button
                  key={tid}
                  type="button"
                  onClick={() => setFocusedTeam(tid === focusedTeam ? null : tid)}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold border transition cursor-pointer inline-flex items-center gap-1 ${
                    isFocus
                      ? 'border-orange-500 bg-orange-500/15 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:border-slate-400'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: KBO_TEAMS[tid].primaryColor }}
                  />
                  <span>
                    {KBO_TEAMS[tid].shortName} ({rank}위)
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Win-Loss Margin Line Chart */}
          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[540px] h-auto select-none">
              {[-maxAbsMargin, -Math.round(maxAbsMargin / 2), 0, Math.round(maxAbsMargin / 2), maxAbsMargin].map(
                (val) => {
                  const y = padT + ((maxAbsMargin - val) / (maxAbsMargin * 2)) * plotH;
                  return (
                    <g key={val}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={W - padR}
                        y2={y}
                        stroke={val === 0 ? '#94a3b8' : 'currentColor'}
                        strokeDasharray={val === 0 ? '4 4' : undefined}
                        className={val === 0 ? '' : 'text-slate-200 dark:text-slate-800'}
                        strokeWidth={val === 0 ? 1.3 : 0.7}
                      />
                      <text
                        x={padL - 8}
                        y={y + 3.5}
                        textAnchor="end"
                        className="fill-slate-400 text-[9px] font-mono-stats"
                      >
                        {val > 0 ? `+${val}` : val}
                      </text>
                    </g>
                  );
                }
              )}

              {marginPoints.length >= 2 && (() => {
                const pts = marginPoints
                  .map((m, i) => {
                    const x = padL + (i / Math.max(1, marginPoints.length - 1)) * plotW;
                    const y = padT + ((maxAbsMargin - m.margin) / (maxAbsMargin * 2)) * plotH;
                    return `${x.toFixed(1)},${y.toFixed(1)}`;
                  })
                  .join(' ');
                const last = marginPoints[marginPoints.length - 1];
                const lastY = padT + ((maxAbsMargin - last.margin) / (maxAbsMargin * 2)) * plotH;
                const strokeColor = last.margin >= 0 ? '#10b981' : '#f43f5e';
                return (
                  <g>
                    <polyline
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={2.8}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      points={pts}
                    />
                    <circle cx={W - padR} cy={lastY} r={4} fill={strokeColor} />
                    <text
                      x={W - padR + 7}
                      y={lastY + 3.5}
                      fill={strokeColor}
                      className="text-[10px] font-mono-stats font-extrabold"
                    >
                      {last.margin >= 0 ? `+${last.margin}` : last.margin}
                    </text>
                  </g>
                );
              })()}

              {Array.from(
                new Set(
                  [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
                    Math.min(
                      Math.max(0, marginPoints.length - 1),
                      Math.round(ratio * Math.max(0, marginPoints.length - 1))
                    )
                  )
                )
              ).map((idx) => {
                const pt = marginPoints[idx];
                if (!pt) return null;
                const x = padL + (idx / Math.max(1, marginPoints.length - 1)) * plotW;
                return (
                  <text
                    key={`margin-tick-${idx}`}
                    x={x}
                    y={H - 6}
                    textAnchor="middle"
                    className="fill-slate-400 text-[9px] font-mono-stats"
                  >
                    {pt.gameNo}G
                  </text>
                );
              })}
            </svg>
          </div>

          {/* Monthly Splits Row */}
          {monthSplits.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {monthSplits.map((ms) => (
                <div
                  key={ms.monthKey}
                  className="p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-center space-y-0.5"
                >
                  <div className="text-[11px] font-bold text-slate-500">{ms.label}</div>
                  <div className="text-xs font-mono-stats font-extrabold text-slate-900 dark:text-white">
                    {ms.wins}승 {ms.losses}패{ms.draws > 0 ? ` ${ms.draws}무` : ''}
                  </div>
                  <div
                    className={`text-[11px] font-mono-stats font-bold ${
                      ms.pct >= 0.55
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : ms.pct <= 0.45
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-500'
                    }`}
                  >
                    승률 {ms.pct.toFixed(3)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
