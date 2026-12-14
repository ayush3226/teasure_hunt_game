// LocalStorage persistence for Treasure Hunt – The Lost Mystery

import { createInitialState } from './engine.js';

export const STORAGE_KEY = 'treasure_hunt_lost_mystery_v1';

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState('medium');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return createInitialState('medium');
    }
    const base = createInitialState(parsed.difficulty || 'medium');
    return {
      ...base,
      ...parsed,
      settings: {
        ...base.settings,
        ...(parsed.settings || {})
      },
      completedLevels: parsed.completedLevels && typeof parsed.completedLevels === 'object'
        ? parsed.completedLevels
        : {},
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : []
    };
  } catch {
    return createInitialState('medium');
  }
}

export function saveProgress(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearProgress() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return createInitialState('medium');
}

export function hasSavedProgress(state) {
  if (!state) return false;
  return Boolean(
    state.hasStarted ||
    state.unlockedLevel > 1 ||
    Object.keys(state.completedLevels || {}).length > 0
  );
}
