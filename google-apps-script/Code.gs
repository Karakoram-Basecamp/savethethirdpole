/**
 * Save The Third Pole — Mountain Day Competition receiver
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
const FOLDER_ID = 'PASTE_YOUR_DRIVE_FOLDER_ID_HERE';

/** Who is emailed when a new entry arrives (comma-separate several). Leave '' for none. */
const NOTIFY_EMAIL = '';

/** Send entrants an automatic confirmation email? */
const SEND_CONFIRMATION = true;

/** true  = every new entry is shown on the website immediately.
 *  false = only entries whose Status you change to Approved / Featured /
 *          Winner / Runner-up are shown (review first). */
const AUTO_PUBLISH = true;

/** Largest accepted file, in MB (keep in step with maxFileMB on the website). */
const MAX_FILE_MB = 8;

const SHEET_NAME = 'Entries';
const HEADERS = [
  'Received', 'Reference', 'Name', 'Email', 'Location', 'Category', 'Title',
  'Description', 'Text', 'Under 18 (guardian consent)', 'File', 'File ID', 'File type', 'Status', 'Notes',
];

/** Statuses that never appear on the website, and those that add a badge. */
const HIDDEN_STATUSES = ['hidden', 'rejected', 'spam', 'deleted'];
const AWARD_STATUSES = ['winner', 'runner-up', 'featured'];
const CACHE_KEY = 'public-entries';

/** Handles a form submission (HTTP POST from the website). */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const data = JSON.parse(e.postData.contents);

    // Spam trap: the hidden "website" field is only ever filled by bots.
    if (data.website) return json({ ok: true, id: 'IGNORED' });

    const problem = validate(data);
    if (problem) return json({ ok: false, error: problem });

    const id = makeReference();
    let fileUrl = '';
    let fileId = '';
    let fileType = '';

    if (data.file && data.file.data) {
      const bytes = Utilities.base64Decode(data.file.data);
      if (bytes.length > MAX_FILE_MB * 1024 * 1024) {
        return json({ ok: false, error: 'The file is larger than ' + MAX_FILE_MB + ' MB.' });
      }
      const folder = categoryFolder(data.category);
      const safeName = (id + ' ' + data.name + ' - ' + data.title).replace(/[\\/:*?"<>|]+/g, '').slice(0, 120);
      const extension = (data.file.name.match(/\.[a-z0-9]+$/i) || [''])[0];
      const file = folder.createFile(Utilities.newBlob(bytes, data.file.type, safeName + extension));
      file.setDescription('Mountain Day Competition entry ' + id + ' by ' + data.name + ' (' + data.email + ')');
      // "Anyone with the link can view" so the website gallery can show it.
      // (Only people with the link can open it; it is not listed publicly.)
      try {
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (shareErr) {
        console.warn('Could not share file publicly (check your Drive sharing policy): ' + shareErr);
      }
      fileUrl = file.getUrl();
      fileId = file.getId();
      fileType = data.file.type;
    }

    sheet().appendRow([
      new Date(), id, data.name, data.email, data.location, data.category, data.title,
      data.description || '', data.text || '', data.minor ? 'Yes' : 'No', fileUrl, fileId, fileType, 'New', '',
    ]);
    CacheService.getScriptCache().remove(CACHE_KEY); // so the gallery shows it at once

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, 'New competition entry ' + id + ': ' + data.title,
        data.name + ' (' + data.location + ') entered "' + data.title + '" in ' + data.category + '.\n\n' +
        (fileUrl ? 'File: ' + fileUrl + '\n' : '') + 'All entries: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
    }

    if (SEND_CONFIRMATION) {
      MailApp.sendEmail(data.email, 'We received your Mountain Day Competition entry (' + id + ')',
        'Dear ' + data.name.split(' ')[0] + ',\n\n' +
        'Thank you for entering "' + data.title + '" in the ' + data.category + ' category of the ' +
        'Save The Third Pole Mountain Day Competition.\n\nYour reference is ' + id + '. ' +
        'Winners and featured entries will be announced on International Mountain Day, 11 December.\n\n' +
        'With best wishes from the mountains,\nSave The Third Pole');
    }

    return json({ ok: true, id: id });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: 'The entry could not be saved. Please try again in a few minutes.' });
  } finally {
    lock.releaseLock();
  }
}

/** GET ?action=entries → public gallery list. Plain GET → status check. */
function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'entries') {
    return json({ ok: true, entries: publicEntries() });
  }
  return json({ ok: true, message: 'Save The Third Pole competition receiver is running.' });
}

/**
 * Builds the list shown on the website: newest first, without emails or
 * other private details. Cached for 60 seconds to keep the page fast.
 */
function publicEntries() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get(CACHE_KEY);
  if (cached) return JSON.parse(cached);

  const rows = sheet().getDataRange().getValues();
  const head = rows.shift().map(String);
  const col = (name) => head.indexOf(name);
  const c = {
    received: col('Received'), id: col('Reference'), name: col('Name'), location: col('Location'),
    category: col('Category'), title: col('Title'), description: col('Description'), text: col('Text'),
    fileId: col('File ID'), fileType: col('File type'), status: col('Status'),
  };

  const list = rows
    .filter((r) => r[c.id])
    .filter((r) => {
      const status = String(r[c.status] || '').trim().toLowerCase();
      if (HIDDEN_STATUSES.indexOf(status) !== -1) return false;
      return AUTO_PUBLISH || status === 'approved' || AWARD_STATUSES.indexOf(status) !== -1;
    })
    .map((r) => {
      const status = String(r[c.status] || '').trim();
      return {
        id: String(r[c.id]),
        date: r[c.received] instanceof Date ? r[c.received].toISOString() : '',
        author: String(r[c.name] || ''),
        location: String(r[c.location] || ''),
        category: String(r[c.category] || ''),
        title: String(r[c.title] || ''),
        description: String(r[c.description] || '').slice(0, 600),
        text: String(r[c.text] || '').slice(0, 6000),
        fileId: String(r[c.fileId] || ''),
        fileType: String(r[c.fileType] || ''),
        award: AWARD_STATUSES.indexOf(status.toLowerCase()) !== -1 ? status : '',
      };
    })
    .reverse()
    .slice(0, 300);

  cache.put(CACHE_KEY, JSON.stringify(list), 60);
  return list;
}

/* ---------- helpers ---------- */

function validate(d) {
  if (!d.name || d.name.length < 2) return 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email || '')) return 'Please enter a valid email address.';
  if (!d.category) return 'Please choose a category.';
  if (!d.title) return 'Please give your entry a title.';
  if (!d.file && (!d.text || d.text.length < 40)) return 'Please attach your entry or paste your text.';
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
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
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
