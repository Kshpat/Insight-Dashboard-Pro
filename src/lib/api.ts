import {
  getDataset,
  generateLiveSession,
  type SessionRecord,
} from "@/data/analyticsData";

// ── Historic data ──────────────────────────────────────────────
let historicCache: SessionRecord[] | null = null;

/**
 * Returns the full 90-day static dataset.
 * First call has a simulated 800ms network delay; subsequent calls are instant.
 */
export const fetchHistoricData = async (): Promise<SessionRecord[]> => {
  if (!historicCache) {
    await new Promise((r) => setTimeout(r, 800));
    historicCache = getDataset();
  }
  return historicCache;
};

// ── Live data ──────────────────────────────────────────────────
let liveSessions: SessionRecord[] = [];

/**
 * Simulates a live traffic feed for the current day.
 * Every call appends 1-5 new sessions timestamped with the real current time
 * and returns the full day's accumulated data.
 */
export const fetchLiveData = async (): Promise<SessionRecord[]> => {
  const sessionsToAdd = Math.floor(Math.random() * 5) + 1;

  for (let i = 0; i < sessionsToAdd; i++) {
    liveSessions.push(generateLiveSession());
  }

  // Return a new array reference so React detects the change
  return [...liveSessions];
};
