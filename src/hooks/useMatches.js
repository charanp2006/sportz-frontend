import { useState, useEffect, useCallback } from 'react';
import { fetchMatches } from '../services/api.js';
import { useWS } from '../context/WSContext.jsx';

/**
 * Manages matches list with polling + WebSocket real-time additions.
 */
export function useMatches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newMatchCount, setNewMatchCount] = useState(0);
  const { ws } = useWS();

  const load = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const data = await fetchMatches(50);
      setMatches(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch matches');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    load(true);
  }, [load]);

  // Listen for WS match_created events
  useEffect(() => {
    const unsub = ws.on('match_created', (message) => {
      const newMatch = message.data;
      setMatches((prev) => {
        // Avoid duplicates
        if (prev.some((m) => m.id === newMatch.id)) return prev;
        setNewMatchCount((c) => c + 1);
        return [newMatch, ...prev];
      });
    });
    return unsub;
  }, [ws]);

  const dismissNewMatchBanner = useCallback(() => {
    setNewMatchCount(0);
  }, []);

  const refresh = useCallback(() => load(false), [load]);

  return { matches, loading, error, newMatchCount, dismissNewMatchBanner, refresh };
}
