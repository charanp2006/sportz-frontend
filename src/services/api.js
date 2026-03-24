import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': 'Sportz-Frontend/1.0',
  },
  timeout: 10000,
});

// ─── Matches ──────────────────────────────────────────────────────────────────

/**
 * Fetch current matches, newest first.
 * @param {number} [limit=50]
 * @returns {Promise<Match[]>}
 */
export async function fetchMatches(limit = 50) {
  const { data } = await api.get('/api/matches', { params: { limit } });
  return data.data;
}

/**
 * Create a new match.
 * @param {CreateMatchPayload} payload
 * @returns {Promise<Match>}
 */
export async function createMatch(payload) {
  const { data } = await api.post('/api/matches', payload);
  return data.data;
}

// ─── Commentary ───────────────────────────────────────────────────────────────

/**
 * Fetch commentary for a match.
 * @param {number} matchId
 * @param {number} [limit=100]
 * @returns {Promise<Commentary[]>}
 */
export async function fetchCommentary(matchId, limit = 100) {
  const { data } = await api.get(`/api/matches/${matchId}/commentary`, {
    params: { limit },
  });
  return data.data;
}

/**
 * Post a commentary entry for a match.
 * @param {number} matchId
 * @param {CreateCommentaryPayload} payload
 * @returns {Promise<Commentary>}
 */
export async function createCommentary(matchId, payload) {
  const { data } = await api.post(`/api/matches/${matchId}/commentary`, payload);
  return data.data;
}

export default api;
