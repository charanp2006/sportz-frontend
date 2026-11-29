import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchCommentary, getApiErrorMessage } from '../services/api.js';
import { useWS } from './useWS.js';

export function useCommentary(matchId) {
  const [feed, setFeed] = useState({ matchId: null, items: [], loading: false, error: null });
  const { ws } = useWS();
  const activeRequest = useRef(0);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const load = useCallback(async (id) => {
    if (!id) return;
    const requestId = ++activeRequest.current;
    setFeed((prev) => ({
      ...prev,
      matchId: id,
      items: prev.matchId === id ? prev.items : [],
      loading: true,
      error: null,
    }));
    try {
      const data = await fetchCommentary(id, 100);
      if (requestId !== activeRequest.current || !mounted.current) return;
      setFeed({ matchId: id, items: Array.isArray(data) ? data : [], loading: false, error: null });
    } catch (err) {
      if (requestId !== activeRequest.current || !mounted.current) return;
      setFeed((prev) => ({
        ...prev,
        loading: false,
        error: getApiErrorMessage(err, 'Failed to fetch commentary'),
      }));
    }
  }, []);

  useEffect(() => {
    activeRequest.current += 1;
    if (!matchId) return undefined;
    ws.subscribe(matchId);
    load(matchId);
    return () => ws.unsubscribe(matchId);
  }, [matchId, load, ws]);

  useEffect(() => {
    const removeListener = ws.on('commentary', (message) => {
      const entry = message?.data;
      if (!entry?.id || entry.matchId !== matchId) return;
      setFeed((prev) => {
        const items = prev.matchId === matchId ? prev.items : [];
        if (items.some((item) => item.id === entry.id)) return prev;
        return { matchId, items: [entry, ...items], loading: false, error: null };
      });
    });
    return removeListener;
  }, [ws, matchId]);

  const isCurrent = feed.matchId === matchId;
  return {
    commentary: isCurrent ? feed.items : [],
    loading: isCurrent ? feed.loading : Boolean(matchId),
    error: isCurrent ? feed.error : null,
    refresh: () => load(matchId),
  };
}
