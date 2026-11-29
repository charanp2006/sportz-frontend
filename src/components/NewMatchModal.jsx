import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Loader2 } from 'lucide-react';
import { createMatch, getApiErrorMessage } from '../services/api.js';
import { fromDatetimeLocal, toDatetimeLocal } from '../utils/format.js';

const SPORTS = ['Cricket', 'Football', 'Basketball', 'Tennis', 'Baseball', 'Hockey'];

const defaultForm = () => {
  const now = new Date();
  const later = new Date(now.getTime() + 2 * 60 * 60 * 1000); // +2 hours
  return {
    sport: 'Cricket',
    homeTeam: '',
    awayTeam: '',
    startTime: toDatetimeLocal(now.toISOString()),
    endTime: toDatetimeLocal(later.toISOString()),
    homeScore: '',
    awayScore: '',
  };
};

export default function NewMatchModal({ onClose, onCreated }) {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const firstFieldRef = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    firstFieldRef.current?.focus();
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function validate() {
    const errs = {};
    if (!form.homeTeam.trim()) errs.homeTeam = 'Required';
    if (!form.awayTeam.trim()) errs.awayTeam = 'Required';
    if (!form.startTime || !fromDatetimeLocal(form.startTime)) errs.startTime = 'Required';
    if (!form.endTime || !fromDatetimeLocal(form.endTime)) errs.endTime = 'Required';
    if (form.startTime && form.endTime && form.endTime <= form.startTime) {
      errs.endTime = 'End time must be after start time';
    }
    if (form.homeScore !== '' && (!Number.isInteger(Number(form.homeScore)) || Number(form.homeScore) < 0)) {
      errs.homeScore = 'Must be a non-negative whole number';
    }
    if (form.awayScore !== '' && (!Number.isInteger(Number(form.awayScore)) || Number(form.awayScore) < 0)) {
      errs.awayScore = 'Must be a non-negative whole number';
    }
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    setApiError('');

    try {
      const payload = {
        sport: form.sport.toLowerCase(),
        homeTeam: form.homeTeam.trim(),
        awayTeam: form.awayTeam.trim(),
        startTime: fromDatetimeLocal(form.startTime),
        endTime: fromDatetimeLocal(form.endTime),
      };
      if (form.homeScore !== '') payload.homeScore = Number(form.homeScore);
      if (form.awayScore !== '') payload.awayScore = Number(form.awayScore);

      const newMatch = await createMatch(payload);
      onCreated(newMatch);
      onClose();
    } catch (err) {
      setApiError(getApiErrorMessage(err, 'Failed to create match'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-md animate-bounce-in max-h-[90vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-match-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 id="new-match-title" className="font-bold text-gray-900 text-base">Create New Match</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Sport selector */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Sport
            </label>
            <div className="flex flex-wrap gap-2">
              {SPORTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => set('sport', s)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    form.sport === s
                      ? 'bg-brand-yellow border-gray-900 text-gray-900 shadow-sm'
                      : 'border-gray-200 text-gray-600 hover:border-gray-400'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Teams */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                Home Team
              </label>
              <input
                ref={firstFieldRef}
                type="text"
                aria-label="Home team"
                value={form.homeTeam}
                onChange={(e) => set('homeTeam', e.target.value)}
                placeholder="e.g. Arsenal"
                className={`w-full px-3 py-2 rounded-lg border text-sm font-medium outline-none transition-colors ${
                  errors.homeTeam ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-gray-900'
                }`}
              />
              {errors.homeTeam && (
                <p className="text-xs text-red-500 mt-1">{errors.homeTeam}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                Away Team
              </label>
              <input
                type="text"
                aria-label="Away team"
                value={form.awayTeam}
                onChange={(e) => set('awayTeam', e.target.value)}
                placeholder="e.g. Liverpool"
                className={`w-full px-3 py-2 rounded-lg border text-sm font-medium outline-none transition-colors ${
                  errors.awayTeam ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-gray-900'
                }`}
              />
              {errors.awayTeam && (
                <p className="text-xs text-red-500 mt-1">{errors.awayTeam}</p>
              )}
            </div>
          </div>

          {/* Scores (optional) */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                Home Score <span className="text-gray-400 normal-case font-normal">(opt.)</span>
              </label>
              <input
                type="number"
                min="0"
                aria-label="Home score"
                value={form.homeScore}
                onChange={(e) => set('homeScore', e.target.value)}
                placeholder="0"
                className={`w-full px-3 py-2 rounded-lg border text-sm font-medium outline-none transition-colors ${
                  errors.homeScore ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-gray-900'
                }`}
              />
              {errors.homeScore && <p className="text-xs text-red-500 mt-1">{errors.homeScore}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                Away Score <span className="text-gray-400 normal-case font-normal">(opt.)</span>
              </label>
              <input
                type="number"
                min="0"
                aria-label="Away score"
                value={form.awayScore}
                onChange={(e) => set('awayScore', e.target.value)}
                placeholder="0"
                className={`w-full px-3 py-2 rounded-lg border text-sm font-medium outline-none transition-colors ${
                  errors.awayScore ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-gray-900'
                }`}
              />
              {errors.awayScore && <p className="text-xs text-red-500 mt-1">{errors.awayScore}</p>}
            </div>
          </div>

          {/* Times */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                Start Time
              </label>
              <input
                type="datetime-local"
                aria-label="Start time"
                value={form.startTime}
                onChange={(e) => set('startTime', e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border text-sm outline-none transition-colors ${
                  errors.startTime ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-gray-900'
                }`}
              />
              {errors.startTime && (
                <p className="text-xs text-red-500 mt-1">{errors.startTime}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                End Time
              </label>
              <input
                type="datetime-local"
                aria-label="End time"
                value={form.endTime}
                onChange={(e) => set('endTime', e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border text-sm outline-none transition-colors ${
                  errors.endTime ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-gray-900'
                }`}
              />
              {errors.endTime && (
                <p className="text-xs text-red-500 mt-1">{errors.endTime}</p>
              )}
            </div>
          </div>

          {/* API error */}
          {apiError && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-600 font-medium">
              {apiError}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 btn-primary flex items-center justify-center gap-2 py-2.5"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              {loading ? 'Creating…' : 'Create Match'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-outline py-2.5 px-5"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
