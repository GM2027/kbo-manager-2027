import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Shield, Sparkles, Star, Users } from 'lucide-react';
import { KBO_TEAMS } from '../data/kboTeams';
import {
  buildRecommendedPostseason30,
  getSubmittedPostseasonRoster,
  getTeamPostseasonEligiblePlayers,
  POSTSEASON_ROSTER_LIMIT,
  submitPostseasonRoster,
  summarizePostseasonRoster,
} from '../engine/postseasonRosterEngine';
import { CareerSave, PlayerRole, PostseasonSeriesState } from '../types/kbo';

interface PostseasonRosterPanelProps {
  career: CareerSave;
  liveSeries: PostseasonSeriesState;
  onUpdateCareer?: (next: CareerSave, backup?: CareerSave) => void;
  onSelectPlayer?: (playerId: string) => void;
}

export const PostseasonRosterPanel: React.FC<PostseasonRosterPanelProps> = ({
  career,
  liveSeries,
  onUpdateCareer,
  onSelectPlayer,
}) => {
  const myTeam = career.playerTeamId;
  const isMyTeamPlaying =
    liveSeries.higherSeedTeam === myTeam || liveSeries.lowerSeedTeam === myTeam;
  const submitted = getSubmittedPostseasonRoster(career, liveSeries.round, myTeam);

  const [expanded, setExpanded] = useState(!submitted && liveSeries.games.length === 0);
  const [roleFilter, setRoleFilter] = useState<'전체' | PlayerRole | '선택됨'>('전체');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const initialDraft = useMemo(() => {
    if (submitted) {
      return {
        playerIds: [...submitted.playerIds],
        starterRotationIds: [...submitted.starterRotationIds],
      };
    }
    return buildRecommendedPostseason30(career, myTeam);
  }, [career, myTeam, submitted]);

  const eligiblePlayers = useMemo(
    () => getTeamPostseasonEligiblePlayers(career, myTeam),
    [career, myTeam]
  );
  const eligibleIdSet = useMemo(
    () => new Set(eligiblePlayers.map((p) => p.id)),
    [eligiblePlayers]
  );
  const eligibleIdsSig = useMemo(
    () => eligiblePlayers.map((p) => p.id).join(','),
    [eligiblePlayers]
  );

  const isRosterLocked = liveSeries.games.length > 0;
  const submittedSig = submitted
    ? `${submitted.submittedAt}|${submitted.playerIds.join(',')}|${submitted.starterRotationIds.join(',')}`
    : 'NONE';

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    initialDraft.playerIds.filter((id) => eligibleIdSet.has(id))
  );
  const [starterIds, setStarterIds] = useState<string[]>(() =>
    initialDraft.starterRotationIds.filter((id) => eligibleIdSet.has(id))
  );
  const [lastSyncedRound, setLastSyncedRound] = useState<string>(liveSeries.round);

  // Sync draft when round, submission contents, or eligibility changes (keep ok toast on same-round submit)
  useEffect(() => {
    const cleanPlayers = initialDraft.playerIds.filter((id) => eligibleIdSet.has(id));
    const cleanStarters = initialDraft.starterRotationIds.filter((id) => eligibleIdSet.has(id));
    setSelectedIds(cleanPlayers);
    setStarterIds(cleanStarters);
    if (lastSyncedRound !== liveSeries.round) {
      setNotice(null);
      setLastSyncedRound(liveSeries.round);
    }
    if (!submitted && liveSeries.games.length === 0) {
      setExpanded(true);
    }
  }, [liveSeries.round, submittedSig, eligibleIdsSig]);

  // Prune any newly injured/ineligible player from draft selection so slots never get trapped
  const activeSelectedIds = useMemo(
    () => selectedIds.filter((id) => eligibleIdSet.has(id)),
    [selectedIds, eligibleIdSet]
  );
  const activeStarterIds = useMemo(
    () => starterIds.filter((id) => eligibleIdSet.has(id)),
    [starterIds, eligibleIdSet]
  );

  const selectedSet = useMemo(() => new Set(activeSelectedIds), [activeSelectedIds]);
  const starterSet = useMemo(() => new Set(activeStarterIds), [activeStarterIds]);

  const summary = useMemo(
    () => summarizePostseasonRoster(career, activeSelectedIds, activeStarterIds),
    [career, activeSelectedIds, activeStarterIds]
  );

  const filteredPlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return eligiblePlayers.filter((p) => {
      if (roleFilter === '선택됨' && !selectedSet.has(p.id)) return false;
      if ((roleFilter === '타자' || roleFilter === '투수') && p.role !== roleFilter) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.position.toLowerCase().includes(q) ||
          p.rosterTier.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [eligiblePlayers, roleFilter, search, selectedSet]);

  if (!isMyTeamPlaying) return null;

  const togglePlayer = (playerId: string) => {
    if (isRosterLocked) return;
    setNotice(null);
    if (selectedSet.has(playerId)) {
      setSelectedIds((prev) => prev.filter((id) => id !== playerId && eligibleIdSet.has(id)));
      setStarterIds((prev) => prev.filter((id) => id !== playerId && eligibleIdSet.has(id)));
    } else {
      if (activeSelectedIds.length >= POSTSEASON_ROSTER_LIMIT) {
        setNotice({
          type: 'err',
          text: `포스트시즌 출장자 명단은 최대 ${POSTSEASON_ROSTER_LIMIT}명까지만 선택할 수 있습니다.`,
        });
        return;
      }
      setSelectedIds((prev) => [...prev.filter((id) => eligibleIdSet.has(id)), playerId]);
    }
  };

  const toggleStarter = (playerId: string) => {
    if (isRosterLocked) return;
    setNotice(null);
    if (!selectedSet.has(playerId)) return;
    if (starterSet.has(playerId)) {
      setStarterIds((prev) => prev.filter((id) => id !== playerId && eligibleIdSet.has(id)));
    } else {
      if (activeStarterIds.length >= 5) {
        setNotice({ type: 'err', text: '포스트시즌 선발 로테이션은 최대 5명(권장 4선발)까지 지정할 수 있습니다.' });
        return;
      }
      setStarterIds((prev) => [...prev.filter((id) => eligibleIdSet.has(id)), playerId]);
    }
  };

  const handleAutoRecommend = () => {
    if (isRosterLocked) return;
    const rec = buildRecommendedPostseason30(career, myTeam);
    setSelectedIds(rec.playerIds);
    setStarterIds(rec.starterRotationIds);
    setNotice({
      type: 'ok',
      text: 'KBO 단기전 4선발 + 필승 불펜 + 대주자·수비 스페셜리스트 30인 추천 명단을 세팅했습니다.',
    });
  };

  const handleSubmit = () => {
    if (!onUpdateCareer || isRosterLocked) return;
    try {
      setNotice(null);
      const { nextCareer, backupSnapshot, submission } = submitPostseasonRoster(
        career,
        liveSeries.round,
        activeSelectedIds,
        activeStarterIds
      );
      const finalSummary = summarizePostseasonRoster(
        nextCareer,
        submission.playerIds,
        submission.starterRotationIds
      );
      onUpdateCareer(nextCareer, backupSnapshot);
      setNotice({
        type: 'ok',
        text: `${liveSeries.label} ${finalSummary.total}인 출장자 명단(투수 ${finalSummary.pitchers} · ${finalSummary.starters}선발 / 야수 ${finalSummary.batters})을 KBO에 공식 제출했습니다!`,
      });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : '엔트리 제출 오류' });
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-amber-500/45 rounded-xl p-4 sm:p-5 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <Shield className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {KBO_TEAMS[myTeam].shortName} {liveSeries.label} 30인 출장자 명단 편성
            </h3>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                submitted
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
              }`}
            >
              {submitted
                ? `제출 완료 (${submitted.playerIds.length}명 · ${submitted.starterRotationIds.length}선발)`
                : '미제출 (제출 전 기본 1군 엔트리 적용)'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            시리즈마다 KBO 규정 30인 엔트리와 단기전 4선발 체제를 직접 제출할 수 있습니다. 비선발 투수는 자동으로 불펜/롱릴리프로 대기합니다.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="px-3 py-1.5 rounded border border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 font-bold cursor-pointer"
        >
          {expanded ? '편성 창 접기' : '30인 엔트리 편성 / 수정'}
        </button>
      </div>

      {/* Live Roster Composition Bar */}
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-stats">
        <span
          className={`px-2 py-0.5 rounded font-extrabold ${
            summary.total === POSTSEASON_ROSTER_LIMIT
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
          }`}
        >
          총원 {summary.total}/{POSTSEASON_ROSTER_LIMIT}명
        </span>
        <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300 font-bold">
          투수 {summary.pitchers} ({summary.starters}선발 · 불펜 {summary.relievers})
        </span>
        <span className="px-2 py-0.5 rounded bg-orange-500/10 text-orange-700 dark:text-orange-300 font-bold">
          야수 {summary.batters} (포수 {summary.catchers} · 내야 {summary.infielders} · 외야 {summary.outfielders})
        </span>
        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          대주자 특화 {summary.pinchRunners}명 · 큰경기강세 {summary.bigGameCount}명
        </span>
      </div>

      {notice && (
        <div
          className={`px-3 py-2 rounded border font-semibold ${
            notice.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
              : 'border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          {notice.text}
        </div>
      )}

      {expanded && (
        <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="선수명 · 포지션 검색..."
                className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs w-44"
              />
              {(['전체', '투수', '타자', '선택됨'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setRoleFilter(f)}
                  className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                    roleFilter === f
                      ? 'bg-amber-500 text-slate-950'
                      : 'border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isRosterLocked ? (
                <span className="px-3 py-1.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold">
                  시리즈 개시 완료 · 30인 명단 고정 (변경 불가)
                </span>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleAutoRecommend}
                    className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>AI 단기전 30인 추천 (4선발)</span>
                  </button>
                  {onUpdateCareer && (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="px-4 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-black inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{liveSeries.label} 30인 엔트리 공식 제출</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Selected Starters Preview */}
          <div className="p-2.5 rounded bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200 dark:border-sky-900/60 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="font-extrabold text-sky-800 dark:text-sky-300 inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              가을야구 선발 로테이션 ({activeStarterIds.length}선발):
            </span>
            {activeStarterIds.length === 0 ? (
              <span className="text-slate-400">아래 선택된 투수에서 ★선발 버튼을 눌러 지정하세요.</span>
            ) : (
              activeStarterIds.map((id, idx) => {
                const sp = career.players[id];
                if (!sp) return null;
                return (
                  <span
                    key={id}
                    className="px-2 py-0.5 rounded bg-sky-600 text-white font-bold font-mono-stats"
                  >
                    {idx + 1}선발 {sp.name} ({sp.ability})
                  </span>
                );
              })
            )}
          </div>

          {/* Player Selection Grid */}
          <div className="max-h-80 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 pr-1">
            {filteredPlayers.map((p) => {
              const isSelected = selectedSet.has(p.id);
              const isStarter = starterSet.has(p.id);
              const spd = Math.round(
                p.ootpRatings?.baserunning?.speed ?? p.v18Ratings?.batting?.speed ?? 0
              );
              return (
                <div
                  key={p.id}
                  className={`px-2.5 py-2 rounded border flex items-center justify-between gap-2 transition ${
                    isSelected
                      ? 'border-amber-500/60 bg-amber-500/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 opacity-75 hover:opacity-100'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => togglePlayer(p.id)}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`w-3.5 h-3.5 rounded inline-flex items-center justify-center text-[10px] font-black shrink-0 ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950'
                            : 'border border-slate-400 text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <span
                        onClick={(e) => {
                          if (onSelectPlayer) {
                            e.stopPropagation();
                            onSelectPlayer(p.id);
                          }
                        }}
                        className="font-bold text-slate-900 dark:text-white hover:underline truncate"
                      >
                        {p.name}
                      </span>
                      <span className="text-[10px] font-mono-stats text-slate-500">
                        {p.position} · {p.rosterTier}
                      </span>
                      {p.hiddenTrait === '큰경기강세' && (
                        <span className="px-1 py-0.2 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400 text-[9px] font-extrabold">
                          큰경기
                        </span>
                      )}
                      {p.role === '타자' && spd >= 78 && (
                        <span className="px-1 py-0.2 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[9px] font-extrabold">
                          대주자
                        </span>
                      )}
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {p.role === '투수' && isSelected && (
                      <button
                        type="button"
                        onClick={() => toggleStarter(p.id)}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold inline-flex items-center gap-0.5 cursor-pointer ${
                          isStarter
                            ? 'bg-sky-600 text-white'
                            : 'border border-slate-300 dark:border-slate-700 text-slate-500 hover:border-sky-500'
                        }`}
                        title="포스트시즌 선발 로테이션 지정 / 해제"
                      >
                        <Star className="w-2.5 h-2.5 fill-current" />
                        <span>{isStarter ? '선발' : '불펜'}</span>
                      </button>
                    )}
                    <span className="font-mono-stats text-[11px] font-extrabold text-orange-600 dark:text-orange-400">
                      {p.ability}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
