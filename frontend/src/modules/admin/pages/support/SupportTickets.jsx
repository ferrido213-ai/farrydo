import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronRight,
  Filter,
  Send,
  Inbox,
  Clock3,
  UserCheck,
  CheckCircle2,
  AlertCircle,
  Phone,
  MessageSquareText,
  Headset,
} from 'lucide-react';
import { adminSupportService } from '../../../shared/services/supportTicketService';
import { socketService } from '../../../../shared/api/socket';
import { ADMIN_TOPICS, useAdminAutoRefresh } from '../../utils/adminLiveRefresh';

const formatMessageTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

const statusBadgeClass = (status) => {
  if (status === 'closed') return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200';
  if (status === 'assigned') return 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200';
  return 'bg-amber-50 text-amber-700 ring-1 ring-amber-200';
};

const roleAvatarClass = (role) => {
  const r = String(role || '').toLowerCase();
  if (r === 'driver') return 'bg-indigo-100 text-indigo-700';
  if (r === 'owner') return 'bg-purple-100 text-purple-700';
  return 'bg-sky-100 text-sky-700';
};

const initialOf = (name) => String(name || '?').trim().charAt(0).toUpperCase() || '?';

// Full class strings (kept literal so Tailwind keeps them at build time).
const STAT_CARDS = [
  { key: 'awaitingReplyTickets', label: 'Awaiting Reply', Icon: AlertCircle, filter: 'awaiting', num: 'text-rose-600', chip: 'bg-rose-50 text-rose-500', ring: 'border-rose-300 ring-2 ring-rose-100' },
  { key: 'totalTickets', label: 'Total Tickets', Icon: Inbox, filter: 'all', ring: 'border-slate-400 ring-2 ring-slate-100', num: 'text-slate-900', chip: 'bg-slate-100 text-slate-500' },
  { key: 'pendingTickets', label: 'Pending', Icon: Clock3, filter: 'pending', ring: 'border-amber-300 ring-2 ring-amber-100', num: 'text-amber-600', chip: 'bg-amber-50 text-amber-500' },
  { key: 'assignedTickets', label: 'Assigned', Icon: UserCheck, filter: 'assigned', ring: 'border-indigo-300 ring-2 ring-indigo-100', num: 'text-indigo-600', chip: 'bg-indigo-50 text-indigo-500' },
  { key: 'closedTickets', label: 'Closed', Icon: CheckCircle2, filter: 'closed', ring: 'border-emerald-300 ring-2 ring-emerald-100', num: 'text-emerald-600', chip: 'bg-emerald-50 text-emerald-500' },
];

const SupportTickets = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [stats, setStats] = useState({
    totalTickets: 0,
    pendingTickets: 0,
    assignedTickets: 0,
    closedTickets: 0,
    awaitingReplyTickets: 0,
  });
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [userTypeFilter, setUserTypeFilter] = useState('all');
  const [search, setSearch] = useState('');
  // ?ticket=CODE (from the bell or a toast) opens that ticket straight away.
  const [selectedTicketCode, setSelectedTicketCode] = useState(() => searchParams.get('ticket') || '');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const fromUrl = searchParams.get('ticket');
    if (fromUrl && fromUrl !== selectedTicketCode) {
      setSelectedTicketCode(fromUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const selectTicket = (ticketCode) => {
    setSelectedTicketCode(ticketCode);
    setSearchParams(ticketCode ? { ticket: ticketCode } : {}, { replace: true });
  };

  const loadData = async ({ quiet = false } = {}) => {
    if (!quiet) {
      setLoading(true);
      setError('');
    }
    try {
      const [statsResponse, listResponse] = await Promise.all([
        adminSupportService.getTicketStats(),
        adminSupportService.listTickets({
          status: statusFilter,
          userType: userTypeFilter,
          search: search || undefined,
          page: 1,
          limit: 100,
        }),
      ]);
      setStats(statsResponse?.data || {});
      setTickets(listResponse?.data?.results || []);
    } catch (apiError) {
      // A failed background refresh keeps the tickets already on screen.
      if (!quiet) setError(apiError?.message || 'Unable to load support tickets');
    } finally {
      if (!quiet) setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, userTypeFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  // Loaded by code, not only from the list on screen, so a ticket opened from
  // the bell shows even when the current filter hides it.
  useEffect(() => {
    const ticketCode = selectedTicketCode;
    if (!ticketCode) {
      setSelectedTicket(null);
      return;
    }

    let active = true;
    const loadTicket = async () => {
      try {
        const response = await adminSupportService.getTicket(ticketCode);
        if (!active) return;
        setSelectedTicket(response?.data || null);
      } catch (apiError) {
        if (!active) return;
        setError(apiError?.message || 'Unable to load ticket detail');
      }
    };
    loadTicket();
    return () => {
      active = false;
    };
  }, [selectedTicketCode]);

  // Live: a new ticket or a user/driver reply refreshes the list, and the open
  // conversation if it is the one that changed.
  const liveRef = useRef({});
  liveRef.current = { selectedTicketCode, loadData };
  useEffect(() => {
    const handleTicketEvent = async (payload = {}) => {
      const { selectedTicketCode: openCode, loadData: reload } = liveRef.current;
      await reload({ quiet: true });
      if (openCode && payload.ticketCode === openCode) {
        try {
          const detail = await adminSupportService.getTicket(openCode);
          setSelectedTicket(detail?.data || null);
        } catch {
          // The next manual action reloads it.
        }
      }
    };
    socketService.on('support_ticket:new_message', handleTicketEvent);
    socketService.on('support_ticket:answered', handleTicketEvent);
    return () => {
      socketService.off('support_ticket:new_message', handleTicketEvent);
      socketService.off('support_ticket:answered', handleTicketEvent);
    };
  }, []);

  // Timer and tab-return refresh: the list, the counts and the open ticket.
  useAdminAutoRefresh(async () => {
    const openCode = selectedTicketCode;
    await loadData({ quiet: true });
    if (!openCode) return;
    const detail = await adminSupportService.getTicket(openCode);
    if (liveRef.current.selectedTicketCode === openCode) setSelectedTicket(detail?.data || null);
  }, { topics: [ADMIN_TOPICS.support] });

  const updateTicket = async (payload) => {
    if (!selectedTicketCode) return;
    try {
      await adminSupportService.updateTicket(selectedTicketCode, payload);
      await loadData();
      const detail = await adminSupportService.getTicket(selectedTicketCode);
      setSelectedTicket(detail?.data || null);
    } catch (apiError) {
      setError(apiError?.message || 'Unable to update ticket');
    }
  };

  const handleReply = async () => {
    const message = String(replyText || '').trim();
    if (!message || !selectedTicketCode) return;
    setSending(true);
    setError('');
    try {
      await adminSupportService.replyTicket(selectedTicketCode, { message });
      setReplyText('');
      await loadData();
      const detail = await adminSupportService.getTicket(selectedTicketCode);
      setSelectedTicket(detail?.data || null);
    } catch (apiError) {
      setError(apiError?.message || 'Unable to send reply');
    } finally {
      setSending(false);
    }
  };

  const isClosed = selectedTicket?.status === 'closed';

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-xs text-slate-400">
            <span>Support Management</span>
            <ChevronRight size={12} />
            <span className="font-medium text-slate-600">Support Tickets</span>
          </div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
              <Headset size={18} />
            </span>
            Support Tickets
          </h1>
        </div>
      </div>

      {error ? (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600">
          <AlertCircle size={16} />
          {error}
        </div>
      ) : null}

      {/* Stat cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5">
        {STAT_CARDS.map(({ key, label, Icon, filter, num, chip, ring }) => {
          const active = filter && statusFilter === filter;
          const clickable = Boolean(filter);
          return (
            <button
              key={key}
              type="button"
              disabled={!clickable}
              aria-pressed={Boolean(active)}
              title={clickable ? `Show ${label.toLowerCase()}` : undefined}
              // Clicking the active card again goes back to every ticket.
              onClick={clickable ? () => setStatusFilter(active ? 'all' : filter) : undefined}
              className={`group flex items-center gap-3 rounded-2xl border bg-white p-4 text-left shadow-sm transition-all ${
                active
                  ? ring
                  : clickable
                    ? 'border-slate-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md'
                    : 'border-slate-200'
              }`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${chip}`}>
                <Icon size={18} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</span>
                <span className={`block text-2xl font-bold leading-tight ${num}`}>{stats[key] || 0}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Main */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(360px,420px)]">
        {/* List */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-100 p-4">
            <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-500">
              <Filter size={15} />
              Filters
            </span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="all">All status</option>
              <option value="awaiting">Awaiting reply</option>
              <option value="pending">Pending</option>
              <option value="assigned">Assigned</option>
              <option value="closed">Closed</option>
            </select>
            <select
              value={userTypeFilter}
              onChange={(event) => setUserTypeFilter(event.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="all">All user types</option>
              <option value="user">User</option>
              <option value="driver">Driver</option>
              <option value="owner">Owner</option>
            </select>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search ticket..."
              className="min-w-[200px] flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  <th className="px-4 py-3">Ticket</th>
                  <th className="px-4 py-3">Requester</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-16 text-center text-sm text-slate-400">
                      Loading support tickets…
                    </td>
                  </tr>
                ) : tickets.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-16 text-center">
                      <Inbox size={28} className="mx-auto mb-2 text-slate-300" />
                      <p className="text-sm font-medium text-slate-500">No support tickets found</p>
                      <p className="text-xs text-slate-400">New user and driver tickets will appear here.</p>
                    </td>
                  </tr>
                ) : (
                  tickets.map((ticket) => {
                    const selected = ticket.ticketCode === selectedTicketCode;
                    return (
                      <tr
                        key={ticket.id}
                        onClick={() => selectTicket(ticket.ticketCode)}
                        className={`cursor-pointer transition-colors ${selected ? 'bg-indigo-50/60' : 'hover:bg-slate-50'}`}
                      >
                        <td className="px-4 py-3 align-top">
                          <div className="flex items-start gap-1.5">
                            {selected ? <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-500" /> : null}
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-800">{ticket.title}</p>
                              <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">{ticket.ticketCode}</p>
                              {ticket.awaitingReply ? (
                                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600">
                                  <AlertCircle size={10} /> Needs reply
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 align-top">
                          <div className="flex items-center gap-2.5">
                            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${roleAvatarClass(ticket.userType)}`}>
                              {initialOf(ticket.requesterName)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-slate-800">{ticket.requesterName || '—'}</p>
                              <p className="text-[11px] capitalize text-slate-400">{ticket.userType}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 align-top">
                          <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${statusBadgeClass(ticket.status)}`}>
                            {ticket.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right align-top">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              selectTicket(ticket.ticketCode);
                            }}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detail */}
        <div className="flex max-h-[calc(100vh-7rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:sticky xl:top-6">
          {!selectedTicket ? (
            <div className="flex min-h-[320px] flex-1 flex-col items-center justify-center p-8 text-center">
              <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <MessageSquareText size={24} />
              </span>
              <p className="text-sm font-semibold text-slate-600">No ticket selected</p>
              <p className="mt-1 text-xs text-slate-400">Pick a ticket from the list to read and reply.</p>
            </div>
          ) : (
            <>
              {/* header */}
              <div className="border-b border-slate-100 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[11px] text-slate-400">{selectedTicket.ticketCode}</p>
                    <h3 className="mt-0.5 truncate text-lg font-bold text-slate-900">{selectedTicket.title}</h3>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${statusBadgeClass(selectedTicket.status)}`}>
                    {selectedTicket.status}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2.5">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${roleAvatarClass(selectedTicket.userType)}`}>
                    {initialOf(selectedTicket.requesterName)}
                  </span>
                  <div className="min-w-0 text-sm">
                    <p className="truncate font-semibold text-slate-800">
                      {selectedTicket.requesterName} <span className="font-normal capitalize text-slate-400">· {selectedTicket.userType}</span>
                    </p>
                    {selectedTicket.requesterPhone ? (
                      <p className="flex items-center gap-1 text-xs text-slate-400">
                        <Phone size={11} /> {selectedTicket.requesterPhone}
                      </p>
                    ) : null}
                  </div>
                </div>
                <div className="mt-4 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => updateTicket({ assignToMe: true })}
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    Assign To Me
                  </button>
                  <button
                    type="button"
                    disabled={isClosed}
                    onClick={() => updateTicket({ status: 'closed' })}
                    className="flex-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isClosed ? 'Closed' : 'Mark Closed'}
                  </button>
                </div>
              </div>

              {/* messages */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
                {(selectedTicket.messages || []).map((message) => {
                  const admin = message.senderRole === 'admin';
                  return (
                    <div key={message.id} className={`flex flex-col ${admin ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${
                          admin
                            ? 'rounded-br-md bg-indigo-600 text-white'
                            : 'rounded-bl-md border border-slate-200 bg-white text-slate-800'
                        }`}
                      >
                        <p className={`mb-0.5 text-[10px] font-semibold uppercase tracking-wide ${admin ? 'text-indigo-100' : 'text-slate-400'}`}>
                          {message.senderName || message.senderRole}
                        </p>
                        <p className="whitespace-pre-wrap leading-snug">{message.message}</p>
                      </div>
                      <span className="mt-1 px-1 text-[10px] text-slate-400">{formatMessageTime(message.createdAt)}</span>
                    </div>
                  );
                })}
              </div>

              {/* composer */}
              <div className="border-t border-slate-100 p-3">
                <div className="flex items-end gap-2 rounded-xl border border-slate-200 bg-white p-1.5 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100">
                  <textarea
                    rows={1}
                    value={replyText}
                    onChange={(event) => setReplyText(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && !event.shiftKey) {
                        event.preventDefault();
                        handleReply();
                      }
                    }}
                    placeholder="Write a reply…"
                    className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleReply}
                    disabled={sending || !replyText.trim()}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    title="Send reply"
                  >
                    <Send size={16} />
                  </button>
                </div>
                <p className="mt-1 px-1 text-[10px] text-slate-400">Enter to send · Shift+Enter for a new line</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SupportTickets;
