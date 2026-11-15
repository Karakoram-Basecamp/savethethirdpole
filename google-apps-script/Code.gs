/**
 * Save the Third Pole — "Vanishing Ice, Rising Voices" competition receiver
 * ---------------------------------------------------------------------------
 * 1. Receives entries from the website form (POST), saves each uploaded file
 *    into a Google Drive folder (one subfolder per category) and logs every
 *    entry as a row in the Google Sheet this script is attached to.
 * 2. Serves the public entries list (GET ?action=entries) that the website's
 *    gallery reads, so new entries appear on the site straight away.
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
        'Your reference is ' + id + '. Winners will be announced on International Mountain Day, 11 December 2026.\n\n' +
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

  const rows = sheet().getDataRange().getValues();
  const head = rows.shift().map((h) => String(h).trim().toLowerCase());
  const col = (name) => head.indexOf(name.toLowerCase());
  const c = {
    received: col('Received'), id: col('Reference'), name: col('Name'), location: col('Location'),
    category: col('Category'), title: col('Title'), description: col('Description'), text: col('Text'),
    fileId: col('File ID'), fileType: col('File type'), status: col('Status'), link: col('Link'),
    team: col('Team members'), placeDate: col('Place and date'),
  };
  const get = (r, i) => (i === -1 ? '' : r[i]);

  const list = rows
    .map((r, i) => ({ r: r, rowNumber: i + 2 }))
    .filter((x) => String(get(x.r, c.title)).trim() || String(get(x.r, c.id)).trim())
    .filter((x) => {
      const status = String(get(x.r, c.status)).trim().toLowerCase();
      if (HIDDEN_STATUSES.indexOf(status) !== -1) return false;
      return AUTO_PUBLISH || status === 'approved' || AWARD_STATUSES.indexOf(status) !== -1;
    })
    .map((x) => {
      const r = x.r;
      const status = String(get(r, c.status)).trim();
      const received = get(r, c.received);
      return {
        id: String(get(r, c.id)).trim() || 'ROW-' + x.rowNumber,
        date: received instanceof Date ? received.toISOString() : '',
        author: String(get(r, c.name)),
        location: String(get(r, c.location)),
        category: String(get(r, c.category)),
        title: String(get(r, c.title)) || 'Untitled',
        description: String(get(r, c.description)).slice(0, 500),
        text: String(get(r, c.text)).slice(0, 2500),
        fileIds: String(get(r, c.fileId)).split(',').map((x) => x.trim()).filter(String),
        fileTypes: String(get(r, c.fileType)).split(',').map((x) => x.trim()),
        team: String(get(r, c.team)) ? 'yes' : '',
        placeDate: String(get(r, c.placeDate)).slice(0, 160),
        link: String(get(r, c.link)),
        award: AWARD_STATUSES.indexOf(status.toLowerCase()) !== -1 ? status : '',
      };
    })
    .reverse()
    .slice(0, 1000);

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
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

/**
 * Adds a row by column name, so the Sheet keeps working if you reorder
 * columns. Any missing column (e.g. "Link" on an older Sheet) is added.
 */
function appendByHeader(values) {
  const sh = sheet();
  let head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
  HEADERS.forEach((name) => {
    if (head.indexOf(name) === -1) {
      sh.getRange(1, head.length + 1).setValue(name).setFontWeight('bold');
      head.push(name);
    }
  });
  sh.appendRow(head.map((name) => (name in values ? values[name] : '')));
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
