import test from 'node:test';
import assert from 'node:assert/strict';
import {
  capitalize,
  eventTypeBadgeClasses,
  formatTime,
  formatTimeShort,
  fromDatetimeLocal,
  relativeTime,
  sportBadgeClasses,
  sportLabel,
  toDatetimeLocal,
} from '../src/utils/format.js';

test('date helpers return an empty string for invalid dates', () => {
  assert.equal(formatTime('not-a-date'), '');
  assert.equal(formatTimeShort(''), '');
  assert.equal(relativeTime('not-a-date'), '');
});

test('fromDatetimeLocal converts local input to ISO and rejects invalid values', () => {
  const iso = fromDatetimeLocal('2026-01-01T10:30');
  assert.match(iso, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  assert.equal(fromDatetimeLocal(''), '');
  assert.equal(fromDatetimeLocal('invalid'), '');
});

test('toDatetimeLocal round-trips through fromDatetimeLocal', () => {
  const iso = fromDatetimeLocal('2026-06-15T14:45');
  assert.equal(fromDatetimeLocal(toDatetimeLocal(iso)), iso);
});

test('badge helpers handle unknown values', () => {
  assert.equal(capitalize('football'), 'Football');
  assert.equal(capitalize(''), '');
  assert.equal(sportLabel('cricket'), 'CRICKET');
  assert.match(sportBadgeClasses('unknown-sport'), /bg-gray-100/);
  assert.match(eventTypeBadgeClasses('wicket'), /bg-red-100/);
  assert.match(eventTypeBadgeClasses('unknown-event'), /bg-gray-100/);
});
