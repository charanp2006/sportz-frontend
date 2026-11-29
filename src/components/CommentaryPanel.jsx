import React, { useRef, useEffect, useState } from 'react';
import { Video, Loader2 } from 'lucide-react';
import { useCommentary } from '../hooks/useCommentary.js';
import CommentaryEntry from './CommentaryEntry.jsx';

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-8 py-16">
      <div className="w-16 h-16 rounded-full bg-brand-yellow flex items-center justify-center mb-4 shadow-sm">
        <Video className="w-7 h-7 text-gray-900" />
      </div>
      <h3 className="text-base font-bold text-gray-900 mb-1">No Match Selected</h3>
      <p className="text-sm text-gray-500 leading-relaxed">
        Select a match from the list to view live commentary and real-time updates.
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-400">
      <Loader2 className="w-6 h-6 animate-spin" />
      <p className="text-sm font-medium">Loading commentary…</p>
    </div>
  );
}

function ErrorState({ error, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-2 px-6 text-center">
      <p className="text-sm font-semibold text-red-500">Failed to load commentary</p>
      <p className="text-xs text-gray-400">{error}</p>
      <button onClick={onRetry} className="text-xs font-semibold text-red-600 underline">Retry</button>
    </div>
  );
}

export default function CommentaryPanel({ selectedMatch }) {
  const { commentary, loading, error, refresh } = useCommentary(selectedMatch?.id ?? null);
  const [newIds, setNewIds] = useState(new Set());
  const prevLength = useRef(0);
  const listRef = useRef(null);
  const animationTimer = useRef(null);

  useEffect(() => () => clearTimeout(animationTimer.current), []);

  // Track newly arrived entries for animation
  useEffect(() => {
    if (!commentary.length) {
      prevLength.current = 0;
      return;
    }
    if (commentary.length > prevLength.current && prevLength.current > 0) {
      const incoming = commentary.slice(0, commentary.length - prevLength.current);
      const ids = new Set(incoming.map((e) => e.id));
      setNewIds(ids);
      clearTimeout(animationTimer.current);
      animationTimer.current = setTimeout(() => setNewIds(new Set()), 2000);
    }
    prevLength.current = commentary.length;
  }, [commentary]);

  // Auto-scroll to top when new commentary arrives (newest first)
  useEffect(() => {
    if (listRef.current && commentary.length) {
      listRef.current.scrollTop = 0;
    }
  }, [commentary.length]);

  const isLive = selectedMatch?.status === 'live';

  return (
    <div className="flex flex-col h-full">
      {/* Panel header */}
      {selectedMatch ? (
        <div className="flex items-center justify-between px-5 py-3.5 rounded-xl mb-3"
          style={{ background: '#BFE7F8', border: '1.5px solid #a8d8ef' }}>
          <div>
            <h2 className="font-bold text-gray-900 text-sm">Live Commentary</h2>
            <p className="text-xs text-gray-600 mt-0.5 font-medium">
              {selectedMatch.homeTeam} vs {selectedMatch.awayTeam}
            </p>
          </div>
          {isLive && (
            <span className="text-xs font-bold text-gray-700 border border-gray-400 bg-white rounded-full px-3 py-1">
              Real-time
            </span>
          )}
        </div>
      ) : (
        <div className="h-full border-2 border-dashed border-gray-200 rounded-2xl">
          <EmptyState />
        </div>
      )}

      {/* Commentary list */}
      {selectedMatch && (
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto border border-gray-200 rounded-xl bg-white px-4"
          style={{ minHeight: 0 }}
          aria-live="polite"
        >
          {loading && <LoadingState />}
          {!loading && error && <ErrorState error={error} onRetry={refresh} />}
          {!loading && !error && commentary.length === 0 && (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm py-12">
              No commentary yet.
            </div>
          )}
          {!loading && !error && commentary.map((entry) => (
            <CommentaryEntry
              key={entry.id}
              entry={entry}
              isNew={newIds.has(entry.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
