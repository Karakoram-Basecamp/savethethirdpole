import { useCallback, useEffect, useState } from 'react';
import { COMPETITION } from '../data/competition.js';

/** Drive thumbnail URL — works for images and PDFs shared "anyone with the link". */
export const driveThumb = (id, width = 1600) => `https://drive.google.com/thumbnail?id=${id}&sz=w${width}`;
export const driveView = (id) => `https://drive.google.com/file/d/${id}/view`;

/** Maps a category label from the Sheet ("Photography") to its id ("photo"). */
const categoryId = (label) =>
  COMPETITION.categories.find((c) => c.label.toLowerCase() === String(label).toLowerCase() || c.id === label)?.id ?? 'photo';

/** Converts one row from the Apps Script feed into a gallery entry. */
const toEntry = (e) => ({
  id: e.id,
  title: e.title,
  author: e.author,
  location: e.location,
  category: categoryId(e.category),
  description: e.description,
  text: e.text,
  award: e.award,
  date: e.date,
  image: e.fileId ? driveThumb(e.fileId) : null,
  fileUrl: e.fileId ? driveView(e.fileId) : null,
  live: true,
});

/**
 * useLiveEntries — loads entries submitted through the form, straight from
 * the Google Sheet (via the Apps Script web app). Refreshes every 2 minutes
 * while the page is open.
 *
 * @returns {{ entries: object[], status: 'off'|'loading'|'ready'|'error', refresh: Function }}
 */
export function useLiveEntries() {
  const endpoint = COMPETITION.submitEndpoint;
  const [entries, setEntries] = useState([]);
  const [status, setStatus] = useState(endpoint ? 'loading' : 'off');

  const refresh = useCallback(async () => {
    if (!endpoint) return;
    try {
      const res = await fetch(`${endpoint}?action=entries&t=${Date.now()}`);
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Feed error');
      setEntries(data.entries.map(toEntry));
      setStatus('ready');
    } catch {
      setStatus((s) => (s === 'ready' ? 'ready' : 'error'));
    }
  }, [endpoint]);

  useEffect(() => {
    refresh();
    if (!endpoint) return undefined;
    const id = setInterval(() => !document.hidden && refresh(), 120000);
    return () => clearInterval(id);
  }, [endpoint, refresh]);

  return { entries, status, refresh };
}
