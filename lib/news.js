// Read helpers for pages. A storage error shows an empty list instead of breaking the page.
import { store } from './store.js';

export async function listNews(opts) {
  try { return await store().list(opts); } catch (e) { console.error('[news] list failed:', e.message); return []; }
}
export async function getNews(slug) {
  try { return await store().get(slug); } catch (e) { console.error('[news] get failed:', e.message); return null; }
}
