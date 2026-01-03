import type { CreatedToken } from '@/types/token';

const STORAGE_KEY = 'tempo-launchpad-history';

/**
 * Save token creation to history
 */
export function saveTokenCreation(tokenData: CreatedToken): void {
  try {
    const history = getTokenHistory();
    history.unshift(tokenData); // Add to beginning
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Error saving token creation:', error);
  }
}

/**
 * Retrieve all created tokens from history
 */
export function getTokenHistory(): CreatedToken[] {
  try {
    if (typeof window === 'undefined') {
      return [];
    }
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return [];
    }
    return JSON.parse(stored) as CreatedToken[];
  } catch (error) {
    console.error('Error getting token history:', error);
    return [];
  }
}

/**
 * Clear token history
 */
export function clearTokenHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing token history:', error);
  }
}
