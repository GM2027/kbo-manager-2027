import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CheckCheck,
  Inbox,
  Mail,
  MailOpen,
  Sparkles,
  X,
} from 'lucide-react';
import { KBO_TEAMS } from '../data/kboTeams';
import {
  GmInboxAction,
  GmInboxCategory,
  GmInboxMessage,
  GmInboxPriority,
} from '../engine/gmInboxEngine';
import { TeamLogo } from './TeamLogo';

interface GmInboxModalProps {
  open: boolean;
  messages: GmInboxMessage[];
  initialSelectedId?: string | null;
  onClose: () => void;
  onMarkRead: (ids: string[]) => void;
  onMarkAllRead: () => void;
  onExecuteAction: (action: GmInboxAction, messageId: string) => void;
}

type InboxFilter = 'ALL' | 'UNREAD' | 'URGENT' | GmInboxCategory;

const PRIORITY_STYLE: Record<
  GmInboxPriority,
  { label: string; badgeCls: string; dotCls: string }
> = {
  urgent: {
    label: '긴급',
    badgeCls:
      'bg-rose-600 text-white border border-rose-500/70',
    dotCls: 'bg-rose-500',
  },
  important: {
    label: '중요',
    badgeCls:
      'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/40',
    dotCls: 'bg-amber-500',
  },
  info: {
    label: '소식',
    badgeCls:
      'bg-sky-500/15 text-sky-800 dark:text-sky-300 border border-sky-500/35',
    dotCls: 'bg-sky-500',
  },
};

export const GmInboxModal: React.FC<GmInboxModalProps> = ({
  open,
  messages,
  initialSelectedId,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onExecuteAction,
}) => {
  const [filter, setFilter] = useState<InboxFilter>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.isRead).length,
    [messages]
  );
  const urgentCount = useMemo(
    () => messages.filter((m) => m.priority === 'urgent').length,
    [messages]
  );

  const filteredMessages = useMemo(() => {
    if (filter === 'ALL') return messages;
    if (filter === 'UNREAD') return messages.filter((m) => !m.isRead);
    if (filter === 'URGENT') {
      return messages.filter((m) => m.priority === 'urgent' || m.requiresAction);
    }
    return messages.filter((m) => m.category === filter);
  }, [messages, filter]);

  useEffect(() => {
    if (!open) return;
    if (initialSelectedId && messages.some((m) => m.id === initialSelectedId)) {
      setSelectedId(initialSelectedId);
      const target = messages.find((m) => m.id === initialSelectedId);
      if (target && !target.isRead) {
        onMarkRead([target.id]);
      }
      return;
    }
    if (filteredMessages.length > 0 && (!selectedId || !filteredMessages.some((m) => m.id === selectedId))) {
      const first = filteredMessages[0];
      setSelectedId(first.id);
      if (!first.isRead) {
        onMarkRead([first.id]);
      }
    }
  }, [open, initialSelectedId, filteredMessages, messages, selectedId, onMarkRead]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const activeMessage =
    filteredMessages.find((m) => m.id === selectedId) ??
    messages.find((m) => m.id === selectedId) ??
    filteredMessages[0] ??
    null;

  const filterButtons: Array<{ id: InboxFilter; label: string }> = [
    { id: 'ALL', label: `전체 (${messages.length})` },
    { id: 'UNREAD', label: `안 읽음 (${unreadCount})` },
    { id: 'URGENT', label: `긴급·결정 (${urgentCount})` },
    { id: '사건·면담', label: '사건·면담' },
    { id: '트레이드·이적', label: '트레이드·이적' },
    { id: '부상·로스터', label: '부상·로스터' },
    { id: 'MLB·해외', label: 'MLB·해외' },
    { id: '수상·기록', label: '수상·기록' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-[86vh] max-h-[760px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/90 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg team-accent-bg flex items-center justify-center shrink-0">
              <Inbox className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  단장 소식함 (GM Inbox)
                </h2>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                    안 읽음 {unreadCount}건
                  </span>
                )}
                {urgentCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/40 text-[10px] font-bold">
                    긴급 {urgentCount}건
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                구단 사건, 선수 부상·면담, 트레이드 제안, MLB·마이너 계약, 수상 및 주요 리그 속보를 한곳에서 확인하세요.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={unreadCount === 0}
              onClick={onMarkAllRead}
              className={`px-2.5 py-1.5 rounded text-xs font-semibold border flex items-center gap-1 transition-colors ${
                unreadCount === 0
                  ? 'border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed'
                  : 'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer'
              }`}
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>모두 읽음</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              title="소식함 닫기 (ESC)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-1.5 overflow-x-auto shrink-0">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                filter === btn.id
                  ? 'team-accent-bg team-accent-border text-white'
                  : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Split Mail Client Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12">
          {/* Left: Message List */}
          <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[34vh] md:max-h-none">
            {filteredMessages.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 space-y-2">
                <MailOpen className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700" />
                <div className="font-semibold">표시할 소식이 없습니다.</div>
                <p className="text-[11px]">
                  경기나 오프시즌을 진행하면 중요한 사건과 구단 보고가 이곳에 도착합니다.
                </p>
              </div>
            ) : (
              filteredMessages.map((msg) => {
                const isSelected = activeMessage?.id === msg.id;
                const pStyle = PRIORITY_STYLE[msg.priority];
                return (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(msg.id);
                      if (!msg.isRead) {
                        onMarkRead([msg.id]);
                      }
                    }}
                    className={`w-full text-left px-3.5 py-2.5 transition-colors cursor-pointer flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-indigo-50/90 dark:bg-indigo-950/40 border-l-2 border-l-indigo-600'
                        : !msg.isRead
                        ? 'bg-amber-50/35 dark:bg-slate-900/95 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                        : 'bg-white dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800/60 opacity-85'
                    }`}
                  >
                    <div className="pt-1 shrink-0">
                      {!msg.isRead ? (
                        <span
                          className={`block w-2 h-2 rounded-full ${pStyle.dotCls}`}
                          title="안 읽은 소식"
                        />
                      ) : (
                        <MailOpen className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5 text-[10px]">
                        <div className="flex items-center gap-1 min-w-0">
                          <span className={`px-1.5 py-0.2 rounded font-bold shrink-0 ${pStyle.badgeCls}`}>
                            {pStyle.label}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 truncate font-semibold">
                            {msg.sender}
                          </span>
                        </div>
                        <span className="font-mono-stats text-slate-400 shrink-0">{msg.date}</span>
                      </div>
                      <div
                        className={`text-xs mt-1 line-clamp-2 leading-snug ${
                          !msg.isRead
                            ? 'font-extrabold text-slate-900 dark:text-white'
                            : 'font-semibold text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {msg.title}
                      </div>
                      {msg.requiresAction && (
                        <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                          <AlertTriangle className="w-3 h-3" />
                          <span>단장 확인·처리 필요</span>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right: Reading Pane */}
          <div className="md:col-span-7 overflow-y-auto p-4 sm:p-5 bg-slate-50/40 dark:bg-slate-950/30 flex flex-col">
            {!activeMessage ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400 space-y-2 py-12">
                <Mail className="w-10 h-10 opacity-40" />
                <div className="text-sm font-bold text-slate-500">소식을 선택해 내용을 확인하세요</div>
              </div>
            ) : (
              <div className="space-y-4 flex-1 flex flex-col">
                <div className="pb-3 border-b border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          PRIORITY_STYLE[activeMessage.priority].badgeCls
                        }`}
                      >
                        {PRIORITY_STYLE[activeMessage.priority].label}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-semibold">
                        {activeMessage.category}
                      </span>
                      {(activeMessage.badges ?? []).map((b, i) => (
                        <span
                          key={`${b}-${i}`}
                          className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 text-[10px] font-bold"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                    <span className="text-xs font-mono-stats text-slate-500">
                      {activeMessage.date}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                      {activeMessage.title}
                    </h3>
                    {activeMessage.teamId && (
                      <div className="shrink-0">
                        <TeamLogo teamId={activeMessage.teamId} size="sm" />
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <span className="font-bold text-slate-700 dark:text-slate-300">발신:</span>
                    <span>{activeMessage.sender}</span>
                    {activeMessage.teamId && (
                      <>
                        <span>·</span>
                        <span>{KBO_TEAMS[activeMessage.teamId]?.name ?? activeMessage.teamId}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex-1 text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
                  {activeMessage.body}
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    {activeMessage.requiresAction ? (
                      <>
                        <BellRing className="w-3.5 h-3.5 text-rose-500" />
                        <span className="font-semibold text-rose-600 dark:text-rose-400">
                          해당 화면에서 처리 완료 시 긴급 알림이 자동으로 해제됩니다.
                        </span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                        <span>확인한 소식은 자동으로 읽음 처리됩니다.</span>
                      </>
                    )}
                  </div>
                  {activeMessage.action && (
                    <button
                      type="button"
                      onClick={() => onExecuteAction(activeMessage.action!, activeMessage.id)}
                      className="px-4 py-2 rounded-lg team-accent-bg text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm hover:opacity-95 cursor-pointer"
                    >
                      <span>{activeMessage.action.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
