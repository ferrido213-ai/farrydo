import { useEffect, useRef } from 'react';

/**
 * Keeps admin pages current without a manual reload.
 *
 * A page passes its own loader to useAdminAutoRefresh. The loader then runs:
 *  - right away when the admin socket reports a change on one of the page's
 *    topics (AdminLayout calls notifyAdminDataChanged for each socket event),
 *  - every `intervalMs` while the tab is visible, which also catches changes
 *    the server never announces (a trip moving from accepted to started),
 *  - when the admin comes back to the tab.
 *
 * The loader must refresh quietly: no full-page spinner and no reset of the
 * page, filters or search the admin is looking at.
 */

const EVENT_NAME = 'admin:data-changed';
const EVENT_DEBOUNCE_MS = 800;
const DEFAULT_INTERVAL_MS = 20000;

// Topics used across the panel. '*' on either side matches everything.
export const ADMIN_TOPICS = {
  trips: 'trips',
  drivers: 'drivers',
  withdrawals: 'withdrawals',
  users: 'users',
  sos: 'sos',
  support: 'support',
  rentals: 'rentals',
  stores: 'stores',
  rewards: 'rewards',
};

export const notifyAdminDataChanged = (topic = '*') => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { topic } }));
};

const matchesTopic = (topics, topic) =>
  topic === '*' || topics.includes('*') || topics.includes(topic);

export const useAdminAutoRefresh = (
  refresh,
  { topics = ['*'], intervalMs = DEFAULT_INTERVAL_MS, enabled = true } = {},
) => {
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;
  const topicsKey = topics.join(',');

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return undefined;

    const topicList = topicsKey.split(',');
    let inFlight = false;
    let lastRunAt = Date.now();
    let debounceTimer = null;

    const run = async () => {
      if (inFlight || document.visibilityState === 'hidden') return;
      inFlight = true;
      lastRunAt = Date.now();
      try {
        await refreshRef.current?.();
      } catch {
        // A failed background refresh keeps the data already on screen; the
        // next tick tries again.
      } finally {
        inFlight = false;
      }
    };

    const onDataChanged = (event) => {
      if (!matchesTopic(topicList, event.detail?.topic || '*')) return;
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(run, EVENT_DEBOUNCE_MS);
    };

    // Coming back to the tab after a while: catch up at once instead of
    // waiting for the next tick.
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastRunAt > 5000) run();
    };

    const interval = intervalMs > 0 ? setInterval(run, intervalMs) : null;
    window.addEventListener(EVENT_NAME, onDataChanged);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);

    return () => {
      clearTimeout(debounceTimer);
      if (interval) clearInterval(interval);
      window.removeEventListener(EVENT_NAME, onDataChanged);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [enabled, intervalMs, topicsKey]);
};
