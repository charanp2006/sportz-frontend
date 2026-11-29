import React, { useState, useCallback, useMemo } from 'react';
import { Plus, RefreshCw, X, Loader2, AlertCircle } from 'lucide-react';
import { useMatches } from '../hooks/useMatches.js';
import MatchCard from '../components/MatchCard.jsx';
import CommentaryPanel from '../components/CommentaryPanel.jsx';
import AddCommentaryPanel from '../components/AddCommentaryPanel.jsx';
import NewMatchModal from '../components/NewMatchModal.jsx';

function NewMatchesBanner({ count, onDismiss }) {
  if (!count) return null;
  return (
    <div className="banner-slide flex items-center justify-between bg-brand-yellow rounded-xl px-4 py-3 mb-4">
      <span className="text-sm font-semibold text-gray-900">
        {count} new {count === 1 ? 'match' : 'matches'} added
      </span>
      <button
        onClick={onDismiss}
        className="flex items-center gap-1.5 text-xs font-bold border border-gray-900 bg-white rounded-full px-3 py-1 hover:bg-gray-50 transition-colors"
      >
        <X className="w-3 h-3" />
        Dismiss
      </button>
    </div>
  );
}

function SportFilter({ active, onChange, sports }) {
  const all = ['All', ...sports];
  return (
    <div className="flex flex-wrap gap-1.5">
      {all.map((s) => (
        <button
          key={s}
          onClick={() => onChange(s)}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
            active === s
              ? 'bg-gray-900 text-white border-gray-900'
              : 'border-gray-200 text-gray-600 hover:border-gray-400 bg-white'
          }`}
        >
          {s}
        </button>
      ))}
    </div>
  );
}

export default function Home() {
  const {
    matches,
    loading,
    error,
    newMatchCount,
    dismissNewMatchBanner,
    refresh,
  } = useMatches();

  const [selectedMatch, setSelectedMatch] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [sportFilter, setSportFilter] = useState('All');

  // Derive unique sports from loaded matches
  const sports = useMemo(
    () => [...new Set(matches.map((m) => m.sport).filter(Boolean))]
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .sort(),
    [matches],
  );

  const filteredMatches = useMemo(
    () => (sportFilter === 'All'
      ? matches
      : matches.filter((m) => m.sport?.toLowerCase() === sportFilter.toLowerCase())),
    [matches, sportFilter],
  );

  // Also keep selected match details in sync
  const syncedSelectedMatch = selectedMatch
    ? (matches.find((m) => m.id === selectedMatch.id) ?? selectedMatch)
    : null;

  const handleSelectMatch = useCallback((match) => {
    setSelectedMatch(match);
  }, []);

  const handleMatchCreated = useCallback((match) => {
    if (match?.id) setSelectedMatch(match);
  }, []);

  // API call count badge (total matches loaded)
  const apiCount = matches.length;

  return (
    <div className="flex flex-col lg:flex-row gap-5 h-full min-h-0">
      {/* ── Left: Matches grid ─────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        {/* Section header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-1 h-5 bg-brand-yellow rounded-full" />
            <h2 className="font-bold text-gray-900 text-base">Current Matches</h2>
          </div>
          <div className="flex items-center gap-2">
            {/* API count badge */}
            <span className="bg-gray-900 text-white text-xs font-bold px-2.5 py-1 rounded-md">
              API: {apiCount}
            </span>
            {/* Refresh */}
            <button
              onClick={refresh}
              disabled={loading}
              className="w-8 h-8 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors disabled:opacity-40"
              title="Refresh matches"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            {/* New match button */}
            <button
              onClick={() => setShowModal(true)}
              className="btn-primary flex items-center gap-1.5 text-xs px-3.5 py-2"
            >
              <Plus className="w-3.5 h-3.5" />
              New Match
            </button>
          </div>
        </div>

        {/* Sport filter */}
        {sports.length > 0 && (
          <div className="mb-3">
            <SportFilter
              active={sportFilter}
              onChange={setSportFilter}
              sports={sports}
            />
          </div>
        )}

        {/* New matches banner */}
        <NewMatchesBanner count={newMatchCount} onDismiss={dismissNewMatchBanner} />

        {/* Match grid — scrollable */}
        <div className="flex-1 overflow-y-auto pr-1" style={{ minHeight: 0 }}>
          {/* Loading */}
          {loading && matches.length === 0 && (
            <div className="flex items-center justify-center py-20 text-gray-400 gap-3">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm font-medium">Loading matches…</span>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-red-700">Failed to load matches</p>
                <p className="text-xs text-red-500 mt-0.5">{error}</p>
              </div>
              <button
                onClick={refresh}
                className="ml-auto text-xs font-semibold text-red-600 underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Empty */}
          {!loading && !error && filteredMatches.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <p className="text-sm font-medium">
                {sportFilter !== 'All'
                  ? `No ${sportFilter} matches found.`
                  : 'No matches yet. Create one!'}
              </p>
            </div>
          )}

          {/* Grid */}
          {filteredMatches.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4">
              {filteredMatches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  isSelected={syncedSelectedMatch?.id === match.id}
                  onSelect={handleSelectMatch}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Right: Commentary panel ────────────────────────────────────────── */}
      <div className="flex flex-col w-full lg:w-[360px] lg:min-w-[300px] shrink-0 min-h-0">
        <div className="flex-1 flex flex-col min-h-0">
          <CommentaryPanel selectedMatch={syncedSelectedMatch} />
        </div>

        {/* Add commentary form (only for live matches) */}
        {syncedSelectedMatch && syncedSelectedMatch.status === 'live' && (
          <AddCommentaryPanel key={syncedSelectedMatch.id} match={syncedSelectedMatch} />
        )}
      </div>

      {/* New match modal */}
      {showModal && (
        <NewMatchModal
          onClose={() => setShowModal(false)}
          onCreated={handleMatchCreated}
        />
      )}
    </div>
  );
}
