/**
 * Format a timestamp to a readable time string (HH:MM:SS or HH:MM AM/PM)
 */
export function formatTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

/**
 * Format a timestamp to HH:MM (short)
 */
export function formatTimeShort(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Capitalize first letter of a string
 */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Get sport label (uppercase)
 */
export function sportLabel(sport) {
  return (sport || '').toUpperCase();
}

/**
 * Get the color classes for an event type badge
 */
export function eventTypeBadgeClasses(eventType) {
  const type = (eventType || '').toLowerCase();

  const map = {
    wicket: 'bg-red-100 text-red-700 border border-red-200',
    six: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
    four: 'bg-blue-100 text-blue-700 border border-blue-200',
    boundary: 'bg-blue-100 text-blue-700 border border-blue-200',
    run: 'bg-green-100 text-green-700 border border-green-200',
    over_end: 'bg-gray-100 text-gray-600 border border-gray-200',
    goal: 'bg-orange-100 text-orange-700 border border-orange-200',
    kickoff: 'bg-indigo-100 text-indigo-700 border border-indigo-200',
    shot: 'bg-purple-100 text-purple-700 border border-purple-200',
    foul: 'bg-red-50 text-red-600 border border-red-100',
    penalty: 'bg-red-100 text-red-700 border border-red-200',
    halftime: 'bg-gray-100 text-gray-600 border border-gray-200',
    fulltime: 'bg-gray-200 text-gray-700 border border-gray-300',
    substitution: 'bg-teal-100 text-teal-700 border border-teal-200',
    timeout: 'bg-amber-100 text-amber-700 border border-amber-200',
    update: 'bg-gray-50 text-gray-500 border border-gray-100',
  };

  return map[type] || 'bg-gray-100 text-gray-600 border border-gray-200';
}

/**
 * Get color classes for sport badge
 */
export function sportBadgeClasses(sport) {
  const s = (sport || '').toLowerCase();
  const map = {
    cricket: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
    football: 'bg-blue-50 text-blue-800 border border-blue-200',
    basketball: 'bg-orange-50 text-orange-800 border border-orange-200',
    tennis: 'bg-yellow-50 text-yellow-800 border border-yellow-200',
    baseball: 'bg-red-50 text-red-800 border border-red-200',
    hockey: 'bg-cyan-50 text-cyan-800 border border-cyan-200',
  };
  return map[s] || 'bg-gray-100 text-gray-700 border border-gray-200';
}

/**
 * Format an ISO datetime for a datetime-local input
 */
export function toDatetimeLocal(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * Convert a datetime-local value to ISO string
 */
export function fromDatetimeLocal(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

/**
 * Get relative time string ("2 min ago", "just now", etc.)
 */
export function relativeTime(dateString) {
  if (!dateString) return '';
  const now = Date.now();
  const then = new Date(dateString).getTime();
  if (Number.isNaN(then)) return '';
  const diffMs = now - then;
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 10) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  return `${diffHr}h ago`;
}
