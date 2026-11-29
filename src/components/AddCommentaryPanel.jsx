import React, { useState, useEffect, useRef } from 'react';
import { Send, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { createCommentary, getApiErrorMessage } from '../services/api.js';

const COMMON_EVENTS = [
  'run', 'four', 'six', 'wicket', 'over_end',
  'goal', 'shot', 'foul', 'halftime', 'fulltime',
  'timeout', 'kickoff', 'update',
];

const defaultForm = {
  message: '',
  eventType: 'update',
  minute: '',
  sequence: '',
  period: '',
  actor: '',
  team: '',
};

export default function AddCommentaryPanel({ match, onAdded }) {
  const [form, setForm] = useState(defaultForm);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const successTimer = useRef(null);

  useEffect(() => () => clearTimeout(successTimer.current), []);

  if (!match || match.status === 'finished') return null;

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.message.trim() || !form.eventType.trim()) return;

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const payload = {
        message: form.message.trim(),
        eventType: form.eventType.trim().toLowerCase(),
      };
      if (form.minute !== '') payload.minute = Number(form.minute);
      if (form.sequence !== '') payload.sequence = Number(form.sequence);
      if (form.period.trim()) payload.period = form.period.trim();
      if (form.actor.trim()) payload.actor = form.actor.trim();
      if (form.team.trim()) payload.team = form.team.trim();

      const entry = await createCommentary(match.id, payload);
      onAdded?.(entry);

      setForm(defaultForm);
      setSuccess(true);
      clearTimeout(successTimer.current);
      successTimer.current = setTimeout(() => setSuccess(false), 2000);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to post commentary'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border border-gray-200 rounded-xl bg-white mt-3 overflow-hidden">
      {/* Toggle header */}
      <button
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        <span>+ Add Commentary</span>
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {open && (
        <form onSubmit={handleSubmit} className="px-4 pb-4 space-y-3 border-t border-gray-100 pt-3">
          {/* Event type chips */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
              Event Type
            </label>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_EVENTS.map((ev) => (
                <button
                  key={ev}
                  type="button"
                  onClick={() => set('eventType', ev)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
                    form.eventType === ev
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'border-gray-200 text-gray-500 hover:border-gray-400'
                  }`}
                >
                  {ev.replace(/_/g, ' ').toUpperCase()}
                </button>
              ))}
              {/* Custom input for unlisted events */}
              {!COMMON_EVENTS.includes(form.eventType) && (
                <input
                  type="text"
                  value={form.eventType}
                  onChange={(e) => set('eventType', e.target.value)}
                  placeholder="custom…"
                  className="px-2.5 py-1 rounded-full text-xs border border-brand-yellow bg-yellow-50 outline-none w-24"
                />
              )}
            </div>
          </div>

          {/* Message */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">
              Message *
            </label>
            <textarea
              aria-label="Commentary message"
              value={form.message}
              onChange={(e) => set('message', e.target.value)}
              placeholder="Describe the event…"
              rows={2}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-gray-900 text-sm outline-none resize-none transition-colors"
            />
          </div>

          {/* Optional fields */}
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              aria-label="Actor"
              value={form.actor}
              onChange={(e) => set('actor', e.target.value)}
              placeholder="Actor (player name)"
              className="px-3 py-1.5 rounded-lg border border-gray-200 focus:border-gray-900 text-xs outline-none"
            />
            <input
              type="text"
              aria-label="Team"
              value={form.team}
              onChange={(e) => set('team', e.target.value)}
              placeholder="Team name"
              className="px-3 py-1.5 rounded-lg border border-gray-200 focus:border-gray-900 text-xs outline-none"
            />
            <input
              type="number"
              min="0"
              aria-label="Minute"
              value={form.minute}
              onChange={(e) => set('minute', e.target.value)}
              placeholder="Minute"
              className="px-3 py-1.5 rounded-lg border border-gray-200 focus:border-gray-900 text-xs outline-none"
            />
            <input
              type="number"
              min="0"
              aria-label="Sequence"
              value={form.sequence}
              onChange={(e) => set('sequence', e.target.value)}
              placeholder="Sequence"
              className="px-3 py-1.5 rounded-lg border border-gray-200 focus:border-gray-900 text-xs outline-none"
            />
            <input
              type="text"
              aria-label="Period"
              value={form.period}
              onChange={(e) => set('period', e.target.value)}
              placeholder="Period (e.g. 1st half)"
              className="px-3 py-1.5 rounded-lg border border-gray-200 focus:border-gray-900 text-xs outline-none"
            />
          </div>

          {/* Error / success */}
          {error && (
            <p className="text-xs text-red-500 font-medium">{error}</p>
          )}
          {success && (
            <p className="text-xs text-green-600 font-semibold">✓ Commentary posted!</p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !form.message.trim()}
            className="w-full btn-primary flex items-center justify-center gap-2 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            {loading ? 'Posting…' : 'Post Commentary'}
          </button>
        </form>
      )}
    </div>
  );
}
