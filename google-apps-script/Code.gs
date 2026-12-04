/**
 * Save the Third Pole — "Vanishing Ice, Rising Voices" competition receiver
 * ---------------------------------------------------------------------------
 * 1. Receives entries from the website form (POST), saves each uploaded file
 *    into a Google Drive folder (one subfolder per category) and logs every
 *    entry as a row in the Google Sheet this script is attached to. Submitted
 *    links (including YouTube and Vimeo) are kept unchanged for the website.
 * 2. Serves the public entries list (GET ?action=entries) that the website's
 *    gallery reads, including every uploaded file ID/type for photo stories.
 *
 * Moderation: change an entry's Status in the Sheet to
 *   Hidden / Rejected          → removed from the website
 *   Winner / Runner-up / Featured → shown with that badge
 *
 * Setup: see README.md in this folder.
 */

/** ID of the Drive folder that receives entries.
 *  Open the folder in Drive; the ID is the last part of the URL:
 *  https://drive.google.com/drive/folders/THIS_PART_IS_THE_ID */
const FOLDER_ID = '1AUiCPV0U7Ql0tcJvDWPY7B0QHjwU7U86';

const SPREADSHEET_ID = '1EkaH9RKH-RmgC3mxOnbkvx1EtTV20tzm5d2Kn3tqT3o'


/** Who is emailed when a new entry arrives (comma-separate several). Leave '' for none. */
const NOTIFY_EMAIL = 'savethirdpole@gmail.com';

/** Send entrants an automatic confirmation email? */
const SEND_CONFIRMATION = true;

/** true  = every new entry is shown on the website immediately.
 *  false = only entries whose Status you change to Approved / Featured /
 *          Winner / Runner-up are shown (review first). */
const AUTO_PUBLISH = true;

/** Largest total upload per entry, in MB (keep in step with maxFileMB on the website). */
const MAX_FILE_MB = 25;

/** Most files one entry may include (photo stories: 6). */
const MAX_FILES = 6;

/** Name used in emails. */
const COMPETITION_NAME = 'Vanishing Ice, Rising Voices';

const SHEET_NAME = 'Entries';
const HEADERS = [
  'Received', 'Reference', 'Name', 'Age', 'Country', 'City', 'Location', 'Email', 'Phone',
  'Category', 'Title', 'Description', 'Place and date', 'Team members', 'Link',
  'Under 18 (guardian consent)', 'File', 'File ID', 'File type', 'Status', 'Notes',
];

/** Statuses that never appear on the website, and those that add a badge. */
const HIDDEN_STATUSES = ['hidden', 'rejected', 'spam', 'deleted'];
const AWARD_STATUSES = ['winner', 'runner-up', 'featured'];
const CACHE_KEY = 'public-entries';

/** Handles a form submission (HTTP POST from the website). */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // Spam trap: the hidden "website" field is only ever filled by bots.
    if (data.website) return json({ ok: true, id: 'IGNORED' });

    // Older form versions sent one `file`; the current form sends `files`.
    const files = (data.files || (data.file ? [data.file] : [])).filter((f) => f && f.data);
    data.hasFiles = files.length > 0;

    const problem = validate(data, files);
    if (problem) return json({ ok: false, error: problem });

    const id = makeReference();
    const saved = files.length ? saveFiles(files, data, id) : [];

    // Only the Sheet write is locked, so several uploads can run at once.
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      appendByHeader({
        'Received': new Date(), 'Reference': id, 'Name': data.name, 'Age': data.age || '',
        'Country': data.country || '', 'City': data.city || '', 'Location': data.location || '',
        'Email': data.email || '', 'Phone': data.phone || '',
        'Category': data.category, 'Title': data.title, 'Description': data.description || '',
        'Place and date': data.placeDate || '', 'Team members': data.team || '', 'Link': data.link || '',
        'Under 18 (guardian consent)': data.minor ? 'Yes' : 'No',
        'File': saved.map((f) => f.url).join('\n'),
        'File ID': saved.map((f) => f.id).join(','),
        'File type': saved.map((f) => f.type).join(','),
        'Status': 'New', 'Notes': '',
      });
      CacheService.getScriptCache().remove(CACHE_KEY); // so the gallery shows it at once
    } finally {
      lock.releaseLock();
    }

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, 'New competition entry ' + id + ': ' + data.title,
        data.name + ' (' + (data.location || '') + ') entered "' + data.title + '" in ' + data.category + '.\n\n' +
        (saved.length ? 'Files:\n' + saved.map((f) => f.url).join('\n') + '\n' : '') +
        (data.link ? 'Link: ' + data.link + '\n' : '') + 'All entries: ' + SpreadsheetApp.openById(SPREADSHEET_ID).getUrl());
    }

    if (SEND_CONFIRMATION && data.email) {
      MailApp.sendEmail(data.email, 'We received your entry to ' + COMPETITION_NAME + ' (' + id + ')',
        'Dear ' + data.name.split(' ')[0] + ',\n\n' +
        'Thank you for entering "' + data.title + '" in the ' + data.category + ' category of ' +
        COMPETITION_NAME + ', the Save the Third Pole International Creative Competition 2026.\n\n' +
        'Your reference is ' + id + '. Winners will be announced on International Mountain Day, 12 December 2026.\n\n' +
        'With best wishes from the mountains,\nSave the Third Pole');
    }

    return json({ ok: true, id: id });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: 'The entry could not be saved. Please try again in a few minutes.' });
  }
}

/** Saves the uploaded files in the category's folder; returns their details. */
function saveFiles(files, data, id) {
  const folder = categoryFolder(data.category);
  const base = (id + ' ' + data.name + ' - ' + data.title).replace(/[\\/:*?"<>|]+/g, '').slice(0, 110);
  return files.map((f, i) => {
    const bytes = Utilities.base64Decode(f.data);
    const extension = (String(f.name).match(/\.[a-z0-9]+$/i) || [''])[0];
    const name = base + (files.length > 1 ? ' (' + (i + 1) + ')' : '') + extension;
    const file = folder.createFile(Utilities.newBlob(bytes, f.type, name));
    file.setDescription(COMPETITION_NAME + ' entry ' + id + ' by ' + data.name);
    // "Anyone with the link can view" so the website gallery can show it.
    // (Only people with the link can open it; it is not listed publicly.)
    try {
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (shareErr) {
      console.warn('Could not share file publicly (check your Drive sharing policy): ' + shareErr);
    }
    return { id: file.getId(), url: file.getUrl(), type: f.type };
  });
}

/** GET ?action=entries → public gallery list. Plain GET → status check. */
function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'entries') {
    try {
      return json({ ok: true, entries: publicEntries() });
    } catch (err) {
      // Always answer with JSON, so the website keeps its last good list
      // instead of receiving an error page.
      console.error(err);
      return json({ ok: false, error: 'Entries could not be loaded.' });
    }
  }
  if (e && e.parameter && e.parameter.action === 'debug') {
    try {
      return json(debugInfo());
    } catch (err) {
      return json({ ok: false, error: String(err) });
    }
  }
  return json({ ok: true, message: 'Save The Third Pole competition receiver is running.' });
}

/**
 * Builds the list shown on the website: newest first, without emails or
 * other private details.
 *
 * - Rows typed into the Sheet by hand are included too (they only need a
 *   Title); they get a reference like ROW-12.
 * - The list is cached for 60 seconds to keep the page fast. Google's cache
 *   holds at most 100 KB per item; a bigger list is simply not cached
 *   (this used to stop the feed and made entries vanish from the site).
 */
function publicEntries() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get(CACHE_KEY);
  if (cached) return JSON.parse(cached);

  const list = sheetRecords()
    .filter((x) => {
      const status = x.status.toLowerCase();
      if (HIDDEN_STATUSES.indexOf(status) !== -1) return false;
      return AUTO_PUBLISH || status === 'approved' || AWARD_STATUSES.indexOf(status) !== -1;
    })
    .sort((p, q) => (q.time || 0) - (p.time || 0)) // newest first
    .slice(0, 1000)
    .map((x) => ({
      id: x.id,
      date: x.time ? new Date(x.time).toISOString() : '',
      author: x.name,
      location: x.location,
      category: x.category,
      title: x.title || 'Untitled',
      description: x.description.slice(0, 500),
      text: x.text.slice(0, 2500),
      fileIds: x.fileIds,
      fileTypes: x.fileTypes,
      team: x.team ? 'yes' : '',
      placeDate: x.placeDate.slice(0, 160),
      link: x.link,
      award: AWARD_STATUSES.indexOf(x.status.toLowerCase()) !== -1 ? x.status : '',
    }));

  const payload = JSON.stringify(list);
  if (payload.length < 95000) {
    try {
      cache.put(CACHE_KEY, payload, 60);
    } catch (err) {
      console.warn('Entries list not cached: ' + err);
    }
  }
  return list;
}

/**
 * Reads every entry from the entries tab as a clean record.
 *
 * Each row is read through the header row when that works. If a row's
 * reference number isn't where the header says (because the Sheet got
 * shifted), the row is read by finding its reference number (MD26-XXXXX)
 * and the fields next to it instead. So entries still show on the website
 * even when the Sheet layout is messy. Duplicate references are shown once.
 */
function sheetRecords() {
  const src = readEntriesSheet();
  const c = src.cols;
  const get = (r, i) => (i === -1 || i >= r.length ? '' : r[i]);
  const seen = {};
  const out = [];

  src.rows.forEach((r, i) => {
    let rec = null;
    const refByHeader = String(get(r, c.id)).trim();
    if (REF_RE.test(refByHeader)) {
      rec = recordFromColumns(r, c, get);
    } else {
      rec = parseEntryRow(r); // reference found somewhere else in the row
      if (!rec && i > 0 && String(get(r, c.title)).trim() && !isHeaderRow(r)) {
        rec = recordFromColumns(r, c, get); // row typed in by hand
        rec.id = rec.id || 'ROW-' + (i + 1);
      }
    }
    if (!rec || seen[rec.id]) return;
    seen[rec.id] = true;
    out.push(rec);
  });
  return out;
}

/** Builds a record from a row using the header-row column positions. */
function recordFromColumns(r, c, get) {
  let ids = String(get(r, c.fileId)).split(',').map((v) => v.trim()).filter(String);
  if (!ids.length) ids = driveIds(String(get(r, c.file)));
  const received = get(r, c.received);
  return normaliseRecord({
    received: received, id: String(get(r, c.id)).trim(), name: get(r, c.name),
    location: String(get(r, c.location)).trim() || [get(r, c.city), get(r, c.country)].map(String).filter((v) => v.trim()).join(', '),
    category: get(r, c.category), title: get(r, c.title), description: get(r, c.description),
    text: get(r, c.text), fileIds: ids, fileTypes: String(get(r, c.fileType)).split(',').map((v) => v.trim()),
    team: get(r, c.team), placeDate: get(r, c.placeDate), link: get(r, c.link), status: get(r, c.status),
  });
}

/** Entry references look like MD26-7K3Q9. */
const REF_RE = /^MD\d{2}-[A-Z0-9]{5}$/;

/** True for a row that is (or contains) the column-name row. */
function isHeaderRow(r) {
  return r.some((v) => String(v).trim().toLowerCase() === 'reference');
}

/**
 * Reads one row by locating its reference number, whatever column it is in.
 * Understands both layouts this script has used:
 *  - current:  Received, Reference, Name, Age, Country, City, Location, Email,
 *              Phone, Category, Title, Description, Place and date,
 *              Team members, Link, Under 18, File, File ID, File type, Status, Notes
 *  - earlier:  Received, Reference, Name, Email, Location, Category, Title,
 *              Description, Text/Link, Under 18, File, File ID, File type, Status, Notes
 * Returns null when the row has no reference number.
 */
function parseEntryRow(r) {
  const k = r.findIndex((v) => REF_RE.test(String(v).trim()));
  if (k === -1) return null;
  const at = (n) => (k + n < r.length ? r[k + n] : '');
  const ageCell = String(at(2)).trim();
  const isCurrent = /^\d{1,3}$/.test(ageCell) || (ageCell === '' && /@/.test(String(at(6))));

  if (isCurrent) {
    return normaliseRecord({
      received: at(-1), id: String(at(0)).trim(), name: at(1), age: at(2), country: at(3), city: at(4),
      location: String(at(5)).trim() || [at(4), at(3)].map(String).filter((v) => v.trim()).join(', '),
      email: at(6), phone: at(7), category: at(8), title: at(9), description: at(10), placeDate: at(11),
      team: at(12), link: at(13), minor: at(14), file: at(15),
      fileIds: String(at(16)).split(',').map((v) => v.trim()).filter(String),
      fileTypes: String(at(17)).split(',').map((v) => v.trim()), status: at(18), notes: at(19),
    });
  }
  const extra = String(at(7)).trim();
  return normaliseRecord({
    received: at(-1), id: String(at(0)).trim(), name: at(1), email: at(2), location: at(3), city: at(3),
    category: at(4), title: at(5), description: at(6),
    link: /^https?:\/\//i.test(extra) ? extra : '', text: /^https?:\/\//i.test(extra) ? '' : extra,
    minor: at(8), file: at(9), fileIds: String(at(10)).split(',').map((v) => v.trim()).filter(String),
    fileTypes: String(at(11)).split(',').map((v) => v.trim()), status: at(12), notes: at(13),
  });
}

/** Cleans up a record: strings, current category names, Drive IDs, time. */
function normaliseRecord(x) {
  const str = (v) => (v === undefined || v === null ? '' : String(v)).trim();
  const received = x.received instanceof Date ? x.received : x.received ? new Date(x.received) : null;
  let ids = (x.fileIds || []).filter(String);
  if (!ids.length && x.file) ids = driveIds(str(x.file));
  return {
    received: received && !isNaN(received) ? received : '',
    time: received && !isNaN(received) ? received.getTime() : 0,
    id: str(x.id), name: str(x.name), age: str(x.age), country: str(x.country), city: str(x.city),
    location: str(x.location), email: str(x.email), phone: str(x.phone),
    category: currentCategory(str(x.category)), title: str(x.title), description: str(x.description),
    text: str(x.text), placeDate: str(x.placeDate), team: str(x.team), link: str(x.link),
    minor: str(x.minor), file: str(x.file), fileIds: ids, fileTypes: x.fileTypes || [],
    status: str(x.status) || 'New', notes: str(x.notes),
  };
}

/** Older category names → the current ones (so the gallery filters work). */
const CATEGORY_NAMES = {
  'photography': 'Photography and Pictorial Story',
  'photo': 'Photography and Pictorial Story',
  'art': 'Art and Sketch',
  'art & illustration': 'Art and Sketch',
  'video': 'Video Skits and Open Creative Expression',
  'writing': 'Video Skits and Open Creative Expression',
};
function currentCategory(name) {
  return CATEGORY_NAMES[name.toLowerCase()] || name;
}

/**
 * Finds the tab that holds the entries. Uses the "Entries" tab when it has
 * rows; otherwise the first tab whose header row has a title column (so rows
 * typed into "Sheet1", or a Google Form "Form Responses 1" tab, also work).
 * Returns the rows and the column positions.
 */
function readEntriesSheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const tabs = ss.getSheets();
  const preferred = ss.getSheetByName(SHEET_NAME);
  const ordered = preferred ? [preferred].concat(tabs.filter((t) => t.getSheetId() !== preferred.getSheetId())) : tabs;

  for (let i = 0; i < ordered.length; i++) {
    const sh = ordered[i];
    if (sh.getLastRow() < 2) continue;
    const rows = sh.getDataRange().getValues();
    const cols = findColumns(rows[0]);
    if (cols.title !== -1 || cols.id !== -1) return { sheet: sh, rows: rows, cols: cols };
  }
  const sh = sheet();
  const rows = sh.getDataRange().getValues();
  return { sheet: sh, rows: rows, cols: findColumns(rows[0] || []) };
}

/** Maps column headings to positions, accepting common alternative names. */
function findColumns(headerRow) {
  const norm = (v) => String(v).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const head = headerRow.map(norm);
  // Exact heading first, then a heading that contains the word(s)
  const find = (names, exactOnly) => {
    for (let i = 0; i < names.length; i++) {
      const k = head.indexOf(norm(names[i]));
      if (k !== -1) return k;
    }
    if (exactOnly) return -1;
    for (let i = 0; i < names.length; i++) {
      const n = norm(names[i]);
      const k = head.findIndex((h) => h.indexOf(n) !== -1);
      if (k !== -1) return k;
    }
    return -1;
  };
  return {
    received: find(['Received', 'Timestamp', 'Submitted', 'Date submitted']),
    id: find(['Reference', 'Ref', 'Entry ID', 'ID'], true),
    name: find(['Name', 'Full name', 'Participant name', 'Your name'], true),
    location: find(['Location'], true),
    city: find(['City', 'City or town']),
    country: find(['Country', 'Country of residence']),
    category: find(['Category']),
    title: find(['Title', 'Entry title', 'Title of entry', 'Title of your entry']),
    description: find(['Description']),
    text: find(['Text'], true),
    file: find(['File', 'Upload', 'Upload your entry', 'Attachment', 'Files'], true),
    fileId: find(['File ID', 'File IDs'], true),
    fileType: find(['File type', 'File types'], true),
    status: find(['Status'], true),
    link: find(['Link', 'Video link', 'URL', 'Link to your work']),
    team: find(['Team members', 'Team']),
    placeDate: find(['Place and date', 'Location and date', 'Where and when']),
  };
}

/** Pulls Google Drive file IDs out of one cell of links. */
function driveIds(text) {
  const ids = [];
  const re = /(?:\/d\/|[?&]id=)([\w-]{20,})/g;
  let m;
  while ((m = re.exec(text))) ids.push(m[1]);
  return ids;
}

/**
 * GET ?action=debug — what the gallery feed can see (no personal data):
 * which tab it reads, its headings, which columns were recognised and how
 * many entries would be shown.
 */
function debugInfo() {
  const src = readEntriesSheet();
  const recognised = {};
  Object.keys(src.cols).forEach((k) => {
    recognised[k] = src.cols[k] === -1 ? '(not found)' : String(src.rows[0][src.cols[k]]);
  });
  CacheService.getScriptCache().remove(CACHE_KEY);
  return {
    ok: true,
    tabsInSpreadsheet: SpreadsheetApp.getActiveSpreadsheet().getSheets().map((t) => t.getName()),
    tabUsed: src.sheet.getName(),
    headings: src.rows[0] || [],
    columnsRecognised: recognised,
    dataRows: Math.max(0, src.rows.length - 1),
    entriesShownOnWebsite: publicEntries().length,
    autoPublish: AUTO_PUBLISH,
  };
}

/* ---------- helpers ---------- */

function validate(d, files) {
  if (!d.name || d.name.length < 2) return 'Please enter your name.';
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email || '');
  if (!hasEmail && !(d.phone && d.phone.length >= 7)) return 'Please give an email address or a contact number.';
  if (!d.category) return 'Please choose a category.';
  if (!d.title) return 'Please give your entry a title.';
  if (d.link && !/^https?:\/\/\S+\.\S+/i.test(d.link)) return 'Please paste the full link, starting with https://';
  if (!files.length && !d.link) return 'Please upload your work or paste a link to it.';
  if (files.length > MAX_FILES) return 'An entry can include up to ' + MAX_FILES + ' files.';
  const total = files.reduce((sum, f) => sum + Math.ceil(String(f.data).length * 3 / 4), 0);
  if (total > MAX_FILE_MB * 1024 * 1024) return 'Together the files are larger than ' + MAX_FILE_MB + ' MB.';
  return '';
}

/** Returns (creating if needed) the subfolder for a category, e.g. "Photography". */
function categoryFolder(name) {
  const root = DriveApp.getFolderById(FOLDER_ID);
  const found = root.getFoldersByName(name);
  return found.hasNext() ? found.next() : root.createFolder(name);
}

/** Returns (creating if needed) the "Entries" sheet with a header row. */
function sheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    writeHeader(sh);
  }
  return sh;
}

/** Puts the column names in row 1 and styles them. */
function writeHeader(sh) {
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
  sh.setFrozenRows(1);
}

/**
 * Makes sure row 1 holds the column names. If row 1 holds an entry (that is
 * what caused shifted rows before), a new row 1 with the names is inserted
 * above it, so nothing is overwritten.
 */
function ensureHeader(sh) {
  if (sh.getLastRow() === 0) {
    writeHeader(sh);
    return;
  }
  const first = String(sh.getRange(1, 1).getValue()).trim().toLowerCase();
  if (first !== 'received') {
    sh.insertRowBefore(1);
    writeHeader(sh);
  }
}

/**
 * ▶ RUN THIS ONCE from the Apps Script editor to clean up the Sheet.
 *
 * - Keeps a full copy of the current tab as "Entries backup <date time>".
 * - Finds every entry (by its MD26-XXXXX reference), wherever its cells
 *   ended up, in both the earlier and the current layout.
 * - Rewrites the "Entries" tab with one header row and one row per entry,
 *   in date order, each value in the right column. Statuses you set
 *   (Hidden, Winner…) and Notes are kept.
 */
function repairSheet() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || readEntriesSheet().sheet;
    const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
    sh.copyTo(ss).setName(SHEET_NAME + ' backup ' + stamp);

    const values = sh.getDataRange().getValues();
    const seen = {};
    const records = [];
    values.forEach((r) => {
      const rec = parseEntryRow(r);
      if (rec && !seen[rec.id]) {
        seen[rec.id] = true;
        records.push(rec);
      }
    });
    records.sort((p, q) => (p.time || 0) - (q.time || 0));

    const rows = records.map((x) => [
      x.received, x.id, x.name, x.age, x.country, x.city || '', x.location, x.email, x.phone,
      x.category, x.title, x.description, x.placeDate, x.team, x.link, x.minor,
      x.file || x.fileIds.map((id) => 'https://drive.google.com/file/d/' + id + '/view').join('\n'),
      x.fileIds.join(','), x.fileTypes.filter(String).join(','), x.status, x.notes,
    ]);

    sh.clear();
    if (sh.getMaxColumns() < HEADERS.length) sh.insertColumnsAfter(sh.getMaxColumns(), HEADERS.length - sh.getMaxColumns());
    writeHeader(sh);
    if (rows.length) sh.getRange(2, 1, rows.length, HEADERS.length).setValues(rows);
    sh.getRange(2, 1, Math.max(rows.length, 1), 1).setNumberFormat('yyyy-mm-dd hh:mm');
    // Remove the hundreds of empty rows/columns left over, keeping a little room.
    const spareRows = sh.getMaxRows() - (rows.length + 1);
    if (spareRows > 50) sh.deleteRows(rows.length + 52, spareRows - 50);
    const spareCols = sh.getMaxColumns() - HEADERS.length;
    if (spareCols > 0) sh.deleteColumns(HEADERS.length + 1, spareCols);
    sh.autoResizeColumns(1, 3);

    CacheService.getScriptCache().remove(CACHE_KEY);
    console.log('Repaired: ' + rows.length + ' entries rewritten. Backup tab: ' + SHEET_NAME + ' backup ' + stamp);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Adds a row by column name, so the Sheet keeps working if you reorder
 * columns. Any missing column (e.g. "Link" on an older Sheet) is added.
 */
function appendByHeader(values) {
  const sh = sheet();
  ensureHeader(sh);
  const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map((v) => String(v).trim());
  HEADERS.forEach((name) => {
    if (head.indexOf(name) === -1) {
      sh.getRange(1, head.length + 1).setValue(name).setFontWeight('bold');
      head.push(name);
    }
  });
  // First column with each name wins, so duplicated headings can't shift data.
  const row = head.map((name, i) => (head.indexOf(name) === i && name in values ? values[name] : ''));
  sh.getRange(sh.getLastRow() + 1, 1, 1, row.length).setValues([row]);
}

/** Short readable reference, e.g. MD26-7K3Q9. */
function makeReference() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
  return 'MD26-' + code;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run this once from the editor (▶ Run) to grant permissions and test the folder ID. */
function testSetup() {
  const folder = DriveApp.getFolderById(FOLDER_ID);
  sheet();
  console.log('OK: entries will be saved in "' + folder.getName() + '" and logged in this spreadsheet.');
}
