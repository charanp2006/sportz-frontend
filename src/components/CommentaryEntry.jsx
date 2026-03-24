import React from 'react';
import { formatTime, eventTypeBadgeClasses } from '../utils/format.js';

export default function CommentaryEntry({ entry, isNew }) {
  const badgeClass = eventTypeBadgeClasses(entry.eventType);

  return (
    <div className={`py-3 border-b border-gray-100 last:border-0 ${isNew ? 'commentary-entry' : ''}`}>
      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
        {/* Timestamp dot */}
        <span className="w-2 h-2 rounded-full bg-yellow-400 flex-shrink-0" />

        {/* Time */}
        <span className="text-xs font-semibold text-gray-500">
          {formatTime(entry.createdAt)}
        </span>

        {/* Minute */}
        {entry.minute != null && (
          <span className="text-xs bg-gray-100 text-gray-600 rounded px-1.5 py-0.5 font-medium">
            {entry.minute}&apos;
          </span>
        )}

        {/* Sequence */}
        {entry.sequence != null && (
          <span className="text-xs bg-gray-100 text-gray-500 rounded px-1.5 py-0.5">
            Seq {entry.sequence}
          </span>
        )}

        {/* Period */}
        {entry.period && (
          <span className="text-xs bg-gray-100 text-gray-500 rounded px-1.5 py-0.5">
            {entry.period}
          </span>
        )}

        {/* Event type */}
        <span className={`tag text-[10px] px-2 py-0.5 rounded ${badgeClass}`}>
          {(entry.eventType || '').toUpperCase().replace(/_/g, ' ')}
        </span>
      </div>

      {/* Actor */}
      {(entry.actor || entry.team) && (
        <p className="text-xs font-semibold text-gray-700 mb-1">
          {[entry.actor, entry.team].filter(Boolean).join(' · ')}
        </p>
      )}

      {/* Message */}
      <p className="text-sm text-gray-800 leading-snug">{entry.message}</p>

      {/* Tags */}
      {entry.tags && entry.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1.5">
          {entry.tags.map((tag, i) => (
            <span
              key={i}
              className="text-[10px] bg-gray-50 text-gray-500 border border-gray-200 rounded px-1.5 py-0.5 font-medium uppercase tracking-wide"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
