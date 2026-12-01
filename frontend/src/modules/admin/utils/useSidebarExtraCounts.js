import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminService } from '../services/adminService';
import { useAdminAutoRefresh } from './adminLiveRefresh';

/**
 * Sidebar badges for deliveries, rentals, car pooling, SOS, wallet top-ups and
 * referrals, all read from one /admin/sidebar-counts call.
 *
 * Pending queues (rental requests and quotes, pooling drivers awaiting
 * approval, active SOS from the rider and driver apps, website enquiries still
 * marked new) show their full count until handled. Feeds that only grow (deliveries, pooling bookings, wallet
 * top-ups, referral sign-ups) show what arrived since the admin last opened
 * that page, remembered per browser like the trip and withdrawal badges.
 */

const SEEN_STORAGE_KEY = 'adminSidebarSeenCounts';

const FEED_PATHS = {
  deliveries: '/admin/deliveries',
  pooling_bookings: '/admin/pooling/bookings',
  wallet_top_ups: '/admin/wallet/payment',
  referrals: '/admin/referrals/dashboard',
};

const readSeen = () => {
  try {
    return JSON.parse(window.localStorage.getItem(SEEN_STORAGE_KEY) || '{}') || {};
  } catch {
    return {};
  }
};

const isOnPath = (pathname, path) => pathname === path || pathname.startsWith(`${path}/`);

export const useSidebarExtraCounts = ({ enabled, pathname }) => {
  const [counts, setCounts] = useState(null);
  const [seen, setSeen] = useState(readSeen);

  const load = useCallback(async () => {
    const response = await adminService.getSidebarCounts();
    setCounts(response?.data || response || null);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setCounts(null);
      return;
    }
    load().catch(() => {});
  }, [enabled, load]);

  useAdminAutoRefresh(load, { topics: ['*'], intervalMs: 30000, enabled });

  // Settle the "seen" totals: a browser's first look, the page the admin is
  // on, and totals that went down (records deleted) all count as seen.
  useEffect(() => {
    if (!counts) return;
    setSeen((previous) => {
      const next = { ...previous };
      let changed = false;
      for (const [key, path] of Object.entries(FEED_PATHS)) {
        const total = Math.max(0, Number(counts[key] || 0));
        if (next[key] === undefined || isOnPath(pathname, path) || total < next[key]) {
          if (next[key] !== total) {
            next[key] = total;
            changed = true;
          }
        }
      }
      if (!changed) return previous;
      try {
        window.localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Private mode: the badges just reset on the next visit.
      }
      return next;
    });
  }, [counts, pathname]);

  return useMemo(() => {
    if (!counts) return {};
    const unseen = (key) => Math.max(0, Number(counts[key] || 0) - Number(seen[key] || 0));
    return {
      [FEED_PATHS.deliveries]: unseen('deliveries'),
      [FEED_PATHS.pooling_bookings]: unseen('pooling_bookings'),
      [FEED_PATHS.wallet_top_ups]: unseen('wallet_top_ups'),
      [FEED_PATHS.referrals]: unseen('referrals'),
      '/admin/pricing/rental-requests': Number(counts.rental_requests_pending || 0),
      '/admin/pricing/rental-quotes': Number(counts.rental_quotes_pending || 0),
      '/admin/pooling/pending-drivers': Number(counts.pooling_drivers_pending || 0),
      '/admin/safety': Number(counts.sos_active?.total || 0),
      '/admin/settings/cms/enquiries': Number(counts.enquiries_new || 0),
    };
  }, [counts, seen]);
};
