import React from 'react';
import { sportLabel, sportBadgeClasses, formatTimeShort } from '../utils/format.js';

function StatusIndicator({ status }) {
  if (status === 'live') {
    return (
      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-red-500 live-dot" />
        <span className="text-xs font-semibold text-red-600">Live</span>
      </div>
    );
  }
  if (status === 'finished') {
    return (
      <span className="text-xs font-semibold text-gray-500">Finished</span>
    );
  }
  return (
    <span className="text-xs font-semibold text-blue-500">Scheduled</span>
  );
}

export default function MatchCard({ match, isSelected, onSelect, apiCallCount }) {
  const isLive = match.status === 'live';
  const isFinished = match.status === 'finished';

  const handleSelect = () => onSelect(match);

  const cardClass = [
    'card p-5 cursor-pointer transition-all duration-200 border-2',
    isSelected
      ? 'match-card-selected border-brand-yellow bg-white'
      : 'border-gray-200 hover:border-gray-300 hover:shadow-md',
  ].join(' ');

  return (
    <div className={cardClass} onClick={handleSelect}>
      {/* Sport badge + status */}
      <div className="flex items-center justify-between mb-4">
        <span
          className={`badge text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${sportBadgeClasses(match.sport)}`}
        >
          {sportLabel(match.sport)}
        </span>
        <StatusIndicator status={match.status} />
      </div>

      {/* Teams + Scores */}
      <div className="space-y-2 mb-4">
        {/* Home team */}
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-gray-900 text-sm truncate">
            {match.homeTeam}
          </span>
          <span className="score-box text-base font-bold">
            {match.homeScore}
          </span>
        </div>
        {/* Away team */}
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-gray-900 text-sm truncate">
            {match.awayTeam}
          </span>
          <span className="score-box text-base font-bold">
            {match.awayScore}
          </span>
        </div>
      </div>

      {/* Footer: time + CTA */}
      <div className="flex items-center justify-between mt-1">
        <span className="text-xs text-gray-400 font-medium">
          {formatTimeShort(match.startTime)}
        </span>

        {isSelected ? (
          <div className="flex items-center gap-2">
            <button
              className="px-4 py-1.5 rounded-full text-xs font-bold bg-sky-100 text-sky-700 border border-sky-200 cursor-default select-none"
            >
              {isLive ? 'Watching Live' : 'Viewing Recap'}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onSelect(null); }}
              className="px-3 py-1.5 rounded-full text-xs font-semibold border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          <button
            className="btn-primary text-xs px-4 py-1.5"
            onClick={(e) => { e.stopPropagation(); handleSelect(); }}
          >
            {isLive ? 'Watch Live' : 'View Recap'}
          </button>
        )}
      </div>
    </div>
  );
}
