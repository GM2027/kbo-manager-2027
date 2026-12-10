import { useState } from 'react';
import { getActiveTeamIds, KBO_TEAMS } from '../data/kboTeams';
import { getUpcomingDraftPickHoldings } from '../engine/leagueLifeEngine';
import type { CareerSave } from '../types/kbo';
import { TeamLogo } from './TeamLogo';

/** 10개 구단 차기 신인 드래프트 1~3라운드 지명권 보유 현황 (트레이드 반영) */
export function DraftPickHoldingsBoard({ career }: { career: CareerSave }) {
  const [open, setOpen] = useState(false);
  const { draftSeason, holdings } = getUpcomingDraftPickHoldings(career);
  const teams = getActiveTeamIds(career);
  const myTeam = career.playerTeamId;
  const tradedCount = teams.reduce(
    (s, t) => s + holdings[t].filter((h) => h.originalTeamId !== t).length,
    0
  );

  return (
    <div className="gm-card p-3 text-xs space-y-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between font-bold cursor-pointer"
      >
        <span>
          {draftSeason} 신인 드래프트 지명권 보유 현황{' '}
          <span className="text-slate-500 font-semibold">(트레이드 이동 {tradedCount}건)</span>
        </span>
        <span className="text-slate-400">{open ? '접기 ▲' : '펼치기 ▼'}</span>
      </button>
      {open && (
        <div className="overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead className="text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-1 px-2 text-left">구단</th>
                {[1, 2, 3].map((r) => (
                  <th key={r} className="py-1 px-2 text-left">
                    {r}라운드
                  </th>
                ))}
                <th className="py-1 px-2 text-right">합계</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {teams.map((t) => {
                const list = holdings[t];
                return (
                  <tr key={t} className={t === myTeam ? 'bg-amber-500/10' : ''}>
                    <td className="py-1 px-2 font-bold whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <TeamLogo teamId={t} size="xs" />
                        {KBO_TEAMS[t].shortName}
                      </span>
                    </td>
                    {[1, 2, 3].map((r) => {
                      const picks = list.filter((h) => h.round === r);
                      return (
                        <td key={r} className="py-1 px-2">
                          {picks.length === 0 ? (
                            <span className="text-rose-500 font-bold">양도</span>
                          ) : (
                            <span className="flex flex-wrap gap-1">
                              {picks.map((h, i) => (
                                <span
                                  key={`${h.originalTeamId}-${i}`}
                                  className={`px-1.5 py-0.5 rounded font-bold ${
                                    h.originalTeamId === t
                                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  }`}
                                >
                                  {h.originalTeamId === t ? '자체' : `${KBO_TEAMS[h.originalTeamId].shortName} 양수`}
                                </span>
                              ))}
                            </span>
                          )}
                        </td>
                      );
                    })}
                    <td className="py-1 px-2 text-right font-mono-stats font-bold">{list.length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
