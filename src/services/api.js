import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
const API_KEY = import.meta.env.VITE_API_KEY || '';

export function getApiErrorMessage(error, fallback = 'Request failed') {
  const data = error?.response?.data;
  const detail = data?.details?.find?.((issue) => issue?.message)?.message;
  if (detail) return detail;
  if (data?.error) return data.error;
  if (error?.code === 'ECONNABORTED') return 'The server took too long to respond';
  if (!error?.response) return 'Unable to reach the server';
  return error.message || fallback;
}

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(API_KEY ? { 'X-Api-Key': API_KEY } : {}),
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
