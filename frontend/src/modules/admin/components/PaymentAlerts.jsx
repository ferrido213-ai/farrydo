import React, { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { adminService } from '../services/adminService';

const SEEN_KEY = 'adminPaymentAlertsSeenAt';
const POLL_MS = 30000;

const timeOf = (item) => new Date(item?.date || 0).getTime() || 0;
const rupees = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const payerRole = (item) => (item.payer?.role === 'driver' ? 'Driver' : 'Customer');

/**
 * Payments by drivers and customers, for the admin bell. Polled, so payments
 * made while nobody was logged in still show; one that arrives while the panel
 * is open also pops up.
 */
export const usePaymentAlerts = ({ enabled, onScreen, onOpen }) => {
  const [items, setItems] = useState([]);
  const [seenAt, setSeenAt] = useState(() => Number(window.localStorage.getItem(SEEN_KEY) || 0));
  // Rows that were new when the tab opened stay highlighted while it is open.
  const [highlightAfter, setHighlightAfter] = useState(0);
  const knownIdsRef = useRef(null);
  const seenAtRef = useRef(seenAt);
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;

  useEffect(() => {
    if (!enabled) {
      setItems([]);
      knownIdsRef.current = null;
      return undefined;
    }

    let active = true;
    const sync = async () => {
      try {
        const response = await adminService.getRecentPayments({ limit: 20 });
        const data = response?.data || response || {};
        const results = Array.isArray(data.results) ? data.results : [];
        if (!active) return;

        const known = knownIdsRef.current;
        const fresh = known ? results.filter((item) => !known.has(item.id)) : [];
        knownIdsRef.current = new Set([...(known || []), ...results.map((item) => item.id)]);
        setItems(results);

        if (!fresh.length) return;
        const [first] = fresh;
        toast(
          (t) => (
            <div className="text-[12px] leading-snug">
              <p className="font-extrabold text-[13px] text-slate-900">
                {fresh.length > 1 ? `${fresh.length} new payments` : `Payment received: ${rupees(first.amount)}`}
              </p>
              <p className="text-slate-600">
                {payerRole(first)}: {first.payer?.name}{fresh.length > 1 ? ` (${rupees(first.amount)}) and more` : ''}
              </p>
              <p className="text-slate-500">{first.kind_label} · {first.method_label}</p>
              <button
                type="button"
                className="mt-1.5 text-[11px] font-bold text-white bg-emerald-600 rounded px-2 py-1"
                onClick={() => { toast.dismiss(t.id); onOpenRef.current?.(); }}
              >
                Open payments
              </button>
            </div>
          ),
          { duration: 10000, id: `payment-${first.id}` },
        );
      } catch {
        // Keep the last list; the next tick retries.
      }
    };

    sync();
    const intervalId = window.setInterval(sync, POLL_MS);
    window.addEventListener('focus', sync);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', sync);
    };
  }, [enabled]);

  useEffect(() => {
    if (onScreen) setHighlightAfter(seenAtRef.current);
  }, [onScreen]);

  // The newest payment's time or now, whichever is later, so a PC clock that
  // runs behind the server cannot leave seen payments counted as new.
  const markSeen = useCallback(() => {
    const next = Math.max(seenAtRef.current, Date.now(), ...items.map(timeOf));
    seenAtRef.current = next;
    setSeenAt(next);
    window.localStorage.setItem(SEEN_KEY, String(next));
  }, [items]);

  useEffect(() => {
    if (onScreen) markSeen();
  }, [onScreen, markSeen]);

  return {
    items,
    highlightAfter,
    unreadCount: items.filter((item) => timeOf(item) > seenAt).length,
  };
};

export const PaymentAlertsPanel = ({ items, highlightAfter, formatTime, onOpen }) => {
  if (!items.length) {
    return (
      <div className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-8 text-center">
        <p className="text-sm font-semibold text-slate-900">No recent payments</p>
        <p className="mt-1 text-xs font-medium text-slate-500">Ride fares, passes and wallet top-ups from the last 7 days show up here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((item) => {
        const isNew = timeOf(item) > highlightAfter;
        return (
          <button
            key={item.id}
            type="button"
            onClick={onOpen}
            className={`w-full rounded-2xl border px-4 py-3 text-left transition-all hover:border-indigo-200 hover:bg-indigo-50/40 ${isNew ? 'border-rose-200 bg-rose-50/40' : 'border-slate-100 bg-white'}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold text-slate-900">{item.payer?.name}</p>
                <p className="truncate text-[11px] font-medium text-slate-500">{item.kind_label} · {item.method_label}</p>
              </div>
              <span className="shrink-0 rounded bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">{rupees(item.amount)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-slate-400">
              <span>{payerRole(item)}{isNew ? ' · New' : ''}</span>
              <span>{formatTime(item.date)}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
