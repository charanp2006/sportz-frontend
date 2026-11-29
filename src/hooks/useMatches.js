import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchMatches, getApiErrorMessage } from '../services/api.js';
import { useWS } from './useWS.js';

const MAX_MATCHES = 100;

export function useMatches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newMatchCount, setNewMatchCount] = useState(0);
  const { ws } = useWS();
  const matchesRef = useRef([]);
  const mounted = useRef(true);

  const commit = useCallback((next) => {
    const capped = next.slice(0, MAX_MATCHES);
    matchesRef.current = capped;
    if (mounted.current) setMatches(capped);
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const load = useCallback(async (showLoading = true) => {
    if (showLoading && mounted.current) setLoading(true);
    if (mounted.current) setError(null);
    try {
      const data = await fetchMatches(50);
      commit(Array.isArray(data) ? data : []);
    } catch (err) {
      if (mounted.current) setError(getApiErrorMessage(err, 'Failed to fetch matches'));
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [commit]);

  useEffect(() => {
    load(true);
  }, [load]);

  useEffect(() => {
    const removeCreated = ws.on('match_created', (message) => {
      const match = message?.data;
      if (!match?.id || matchesRef.current.some((item) => item.id === match.id)) return;
      commit([match, ...matchesRef.current]);
      if (mounted.current) setNewMatchCount((count) => count + 1);
    });

    const removeUpdated = ws.on('match_updated', (message) => {
      const match = message?.data;
      if (!match?.id) return;
      commit(matchesRef.current.map((item) => (item.id === match.id ? { ...item, ...match } : item)));
    });

    return () => {
      removeCreated();
      removeUpdated();
    };
  }, [ws, commit]);

  const dismissNewMatchBanner = useCallback(() => setNewMatchCount(0), []);
  const refresh = useCallback(() => load(false), [load]);

  return { matches, loading, error, newMatchCount, dismissNewMatchBanner, refresh };
}
