import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchCommentary } from '../services/api.js';
import { useWS } from '../context/WSContext.jsx';

/**
 * Manages commentary for a given matchId with real-time WS subscription.
 */
export function useCommentary(matchId) {
  const [commentary, setCommentary] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { ws } = useWS();
  const prevMatchId = useRef(null);

  const load = useCallback(async (id) => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCommentary(id, 100);
      setCommentary(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch commentary');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load and subscribe when matchId changes
  useEffect(() => {
    if (!matchId) {
      setCommentary([]);
      return;
    }

    // Unsubscribe from old match
    if (prevMatchId.current && prevMatchId.current !== matchId) {
      ws.unsubscribe(prevMatchId.current);
    }

    prevMatchId.current = matchId;
    load(matchId);
    ws.subscribe(matchId);

    return () => {
      ws.unsubscribe(matchId);
    };
  }, [matchId, load, ws]);

  // Handle incoming real-time commentary
  useEffect(() => {
    const unsub = ws.on('commentary', (message) => {
      const entry = message.data;
      // Only add if it belongs to the currently selected match
      if (entry.matchId !== matchId) return;
      setCommentary((prev) => {
        if (prev.some((c) => c.id === entry.id)) return prev;
        return [entry, ...prev];
      });
    });
    return unsub;
  }, [ws, matchId]);

  return { commentary, loading, error };
}
