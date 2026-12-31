/*
 * Last loaded admin products and categories, so the admin page can show them at once while a
 * sleeping server wakes up. Holds admin-only notes, so logging out clears it.
 */
const STORAGE_KEY = 'sd:admin:v1';

export const readAdminCache = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return Array.isArray(saved?.products) && Array.isArray(saved?.categories) ? saved : null;
  } catch {
    return null;
  }
};

export const saveAdminCache = (products, categories) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ products, categories }));
  } catch {
    // Storage full or unavailable; the page just waits for the server next time
  }
};

export const clearAdminCache = () => localStorage.removeItem(STORAGE_KEY);
