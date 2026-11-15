import { useCallback, useEffect, useState } from 'react';
import { COMPETITION } from '../data/competition.js';

/** Drive thumbnail URL — works for images and PDFs shared "anyone with the link". */
export const driveThumb = (id, width = 1600) => `https://drive.google.com/thumbnail?id=${id}&sz=w${width}`;
export const driveView = (id) => `https://drive.google.com/file/d/${id}/view`;

/**
 * Video helpers for links people paste. Returns null for links that can't
 * be embedded (Dropbox, Instagram…); those are shown as an "Open link" button.
 */
export function videoFromLink(link) {
  if (!link) return null;
  const yt = link.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  if (yt) return { embed: `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`, thumb: `https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg` };
  const vimeo = link.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return { embed: `https://player.vimeo.com/video/${vimeo[1]}`, thumb: `https://vumbnail.com/${vimeo[1]}.jpg` };
  const drive = link.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]{20,})/);
  if (drive) return { embed: `https://drive.google.com/file/d/${drive[1]}/preview`, thumb: driveThumb(drive[1]) };
  return null;
}

/** Maps a category from the Sheet to its id. Accepts the full label, the
 *  short name, older names (`aliases`) and common words, e.g. "Photo",
 *  "Sketch" or "Film". Anything else stays visible under "All" (null). */
const KEYWORDS = [
  ['art', /art|sketch|paint|draw|illustrat|collage/],
  ['photo', /photo|picture|pictorial/],
  ['video', /video|film|skit|open|music|song|poem|poetry|spoken|dance|craft|model|install|writing/],
];
const categoryId = (label) => {
  const l = String(label || '').trim().toLowerCase();
  if (!l) return null;
  const direct = COMPETITION.categories.find(
    (c) => c.id === l || c.label.toLowerCase() === l || c.short?.toLowerCase() === l || (c.aliases || []).some((a) => a.toLowerCase() === l)
  );
  if (direct) return direct.id;
  const hit = KEYWORDS.find(([id, re]) => re.test(l) && COMPETITION.categories.some((c) => c.id === id));
  return hit ? hit[0] : null;
};
/** Every row from the Sheet is shown; none are dropped for their category. */
const known = () => true;

/** Converts one row from the Apps Script feed into a gallery entry. */
const toEntry = (e) => {
  const linked = videoFromLink(e.link);
  // Current feed: fileIds/fileTypes arrays. Older feed: single fileId/fileType.
  const ids = e.fileIds || (e.fileId ? [e.fileId] : []);
  const types = e.fileTypes || (e.fileType ? [e.fileType] : []);
  const firstVideo = ids.find((id, i) => String(types[i] || '').startsWith('video/'));
  const pictures = ids.filter((id, i) => !String(types[i] || '').startsWith('video/'));
  return {
    id: e.id,
    title: e.title,
    author: e.team ? `${e.author} and team` : e.author,
    location: e.location,
    category: categoryId(e.category),
    description: e.description,
    placeDate: e.placeDate || '',
    text: e.text || '',
    award: e.award,
    date: e.date,
    image: pictures[0] ? driveThumb(pictures[0]) : firstVideo ? driveThumb(firstVideo) : linked?.thumb ?? null,
    images: pictures.map((id) => driveThumb(id)),
    fileUrl: ids[0] ? driveView(ids[0]) : null,
    link: e.link || '',
    // Something playable in the entry viewer: an uploaded video or a video link
    embed: firstVideo ? `https://drive.google.com/file/d/${firstVideo}/preview` : linked?.embed ?? null,
    live: true,
  };
};

/** The last list that loaded is kept in the browser, so a slow or failed
 *  request never empties the gallery (wrapped: storage can be blocked). */
const STORE_KEY = `stp-entries-${COMPETITION.edition}`;
const loadSaved = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
    return Array.isArray(raw) ? raw.map(toEntry).filter(known) : [];
  } catch {
    return [];
  }
};
const save = (raw) => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(raw));
  } catch {
    /* storage full or blocked: fine, the live list still shows */
  }
};

export function useLiveEntries() {
  const endpoint = COMPETITION.submitEndpoint;
  const [entries, setEntries] = useState(() => (endpoint ? loadSaved() : []));
  const [status, setStatus] = useState(endpoint ? 'loading' : 'off');

  const refresh = useCallback(async () => {
    if (!endpoint) {
      console.warn('[Competition] submitEndpoint is empty in src/data/competition.js: the gallery cannot load entries from the Google Sheet.');
      return;
    }
    try {
      const res = await fetch(`${endpoint}?action=entries&t=${Date.now()}`);
      const data = await res.json();
      if (!data.ok || !Array.isArray(data.entries)) throw new Error(data.error || 'Feed error');
      setEntries(data.entries.map(toEntry).filter(known));
      save(data.entries);
      setStatus('ready');
    } catch {
      // Keep whatever is on screen; only report the problem.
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
