import { useMemo, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { COMPETITION } from '../data/competition.js';
import styles from './SubmissionForm.module.css';

/**
 * SubmissionForm — official entry form for "Vanishing Ice, Rising Voices".
 *
 * Asks for what the Participant guide requires: full name, age, country and
 * city, email or contact number, category, title and description (with the
 * category's word range), plus files and/or a link. Photography also asks
 * where and when; Video & Open Creative Expression allows team members.
 *
 * Files are optional when a link is given. Each category sets how many files
 * are allowed (art 1, photography up to 6, models/crafts up to 5).
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s()-]{7,20}$/;
const LINK_RE = /^https?:\/\/\S+\.\S+/i;
const MAX_TOTAL = COMPETITION.maxFileMB * 1024 * 1024;

const INITIAL = {
  name: '',
  age: '',
  country: '',
  city: '',
  email: '',
  phone: '',
  category: '',
  title: '',
  description: '',
  placeDate: '', // photography: where and roughly when the photos were taken
  team: '', // video & open: names of up to four other team members
  files: [],
  link: '',
  guardian: false,
  original: false,
  permissions: false,
  rules: false,
  website: '', // honeypot: real visitors never see or fill this field
};

const words = (text) => text.trim().split(/\s+/).filter(Boolean).length;

/** Reads a File as base64 (without the "data:...;base64," prefix). */
const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** True when a file matches the category's accepted types. */
function accepted(file, category) {
  const allowed = category.accept.split(',').map((a) => a.trim().toLowerCase());
  const name = file.name.toLowerCase();
  return allowed.some((a) => (a.startsWith('.') ? name.endsWith(a) : file.type === a));
}

/** validate — returns field → message for every problem. Pure, easy to test. */
export function validate(v, category) {
  const e = {};
  if (v.name.trim().length < 2) e.name = 'Enter your full name.';
  const age = Number(v.age);
  if (!v.age || !Number.isInteger(age) || age < 3 || age > 120) e.age = 'Enter your age in years.';
  if (v.country.trim().length < 2) e.country = 'Enter your country of residence.';
  if (v.city.trim().length < 2) e.city = 'Enter your city or town.';

  // Email or contact number: at least one.
  const hasEmail = v.email.trim() !== '';
  const hasPhone = v.phone.trim() !== '';
  if (hasEmail && !EMAIL_RE.test(v.email.trim())) e.email = 'Enter an email address like name@example.com.';
  if (hasPhone && !PHONE_RE.test(v.phone.trim())) e.phone = 'Enter a phone number with country code, e.g. +92 300 1234567.';
  if (!hasEmail && !hasPhone) e.email = 'Give an email address or a contact number so we can reach you.';

  if (!category) e.category = 'Choose a category.';
  if (v.title.trim().length < 2) e.title = 'Give your entry a title.';

  if (category) {
    const [min, max] = category.words;
    const n = words(v.description);
    if (n < min || n > max) e.description = `Write ${min}–${max} words (you have ${n}).`;
    if (category.placeDate && v.placeDate.trim().length < 3) e.placeDate = 'Add where and roughly when the photo(s) were taken.';

    const hasLink = v.link.trim() !== '';
    if (hasLink && !LINK_RE.test(v.link.trim())) e.link = 'Paste the full link, starting with https://';
    if (v.files.length > category.maxFiles) e.files = `${category.short} entries can include up to ${category.maxFiles} file${category.maxFiles > 1 ? 's' : ''}.`;
    else if (v.files.some((f) => !accepted(f, category))) e.files = `One of the files isn’t accepted here. Use: ${category.fileHint}.`;
    else if (v.files.reduce((sum, f) => sum + f.size, 0) > MAX_TOTAL) e.files = `Together the files are over ${COMPETITION.maxFileMB} MB. Compress them or share a Google Drive link instead.`;
    if (!v.files.length && !hasLink) e.files = category.link === 'main' ? 'Paste your video link, or upload photos of your model, craft or installation.' : 'Upload your work, or paste a link to it.';
  }

  if (age && age < 18 && !v.guardian) e.guardian = 'Participants under 18 need permission from a parent or legal guardian.';
  if (!v.original) e.original = 'Please confirm the work is original and not made or altered with AI.';
  if (!v.permissions) e.permissions = 'Please confirm you have the permissions and credits needed.';
  if (!v.rules) e.rules = 'Please agree to the terms of the Participant guide.';
  return e;
}

/**
 * sendEntry — posts the entry as JSON to the Google Apps Script web app,
 * which saves the files in Google Drive and logs a row in a Google Sheet.
 * Sent as text/plain so the browser makes a "simple" request (Apps Script
 * cannot answer CORS preflight requests).
 */
async function sendEntry(values, category) {
  const endpoint = COMPETITION.submitEndpoint;
  const isDemo = import.meta.env.DEV || import.meta.env.VITE_STATIC_PREVIEW === 'true';

  if (!endpoint) {
    if (isDemo) return new Promise((r) => setTimeout(() => r({ ok: true, id: 'DEMO-' + Date.now().toString(36).toUpperCase() }), 1400));
    throw new Error(`Submissions are not connected yet. Please email your entry to ${COMPETITION.contactEmail}.`);
  }

  const files = await Promise.all(
    values.files.map(async (f) => ({ name: f.name, type: f.type || 'application/octet-stream', data: await toBase64(f) }))
  );

  const payload = {
    competition: COMPETITION.edition,
    name: values.name.trim(),
    age: Number(values.age),
    country: values.country.trim(),
    city: values.city.trim(),
    location: `${values.city.trim()}, ${values.country.trim()}`,
    email: values.email.trim(),
    phone: values.phone.trim(),
    category: category.label,
    title: values.title.trim(),
    description: values.description.trim(),
    placeDate: values.placeDate.trim(),
    team: values.team.trim(),
    link: values.link.trim(),
    minor: Number(values.age) < 18,
    website: values.website,
    files,
  };

  const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new Error(data.error || 'The entry could not be saved. Please try again in a few minutes.');
  return data;
}

export default function SubmissionForm({ onSubmitted }) {
  const [values, setValues] = useState(INITIAL);
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [result, setResult] = useState(null);
  const [serverError, setServerError] = useState('');
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef(null);

  const category = useMemo(() => COMPETITION.categories.find((c) => c.id === values.category), [values.category]);
  const errors = validate(values, category);
  const show = (f) => touched[f] && errors[f];
  const isMinor = Number(values.age) > 0 && Number(values.age) < 18;
  const descWords = words(values.description);

  const update = (e) => {
    const { name, value, type, checked } = e.target;
    setValues((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }));
  };
  const blur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  /** Adds picked or dropped files (up to the category's limit). */
  const addFiles = (list) => {
    const incoming = Array.from(list || []);
    if (!incoming.length) return;
    setValues((v) => {
      const max = category?.maxFiles ?? 1;
      const merged = max === 1 ? incoming.slice(0, 1) : [...v.files, ...incoming].slice(0, max);
      return { ...v, files: merged };
    });
    setTouched((t) => ({ ...t, files: true }));
    if (fileInput.current) fileInput.current.value = '';
  };
  const removeFile = (index) => setValues((v) => ({ ...v, files: v.files.filter((_, i) => i !== index) }));

  const field = (name) => ({
    id: `entry-${name}`,
    name,
    value: values[name],
    onChange: update,
    onBlur: blur,
    'aria-invalid': Boolean(show(name)),
    'aria-describedby': `entry-${name}-error`,
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    setTouched(Object.fromEntries(Object.keys(INITIAL).map((k) => [k, true])));
    const first = Object.keys(errors)[0];
    if (first) {
      document.getElementById(first === 'files' ? 'entry-files' : `entry-${first}`)?.focus();
      return;
    }
    if (values.website) return; // bot filled the honeypot; silently ignore
    setStatus('sending');
    setServerError('');
    try {
      const res = await sendEntry(values, category);
      setResult(res);
      setStatus('sent');
      // Hand the new entry to the page so it appears in the gallery at once.
      const previews = values.files.filter((f) => f.type.startsWith('image/') && !/heic/i.test(f.type)).map((f) => URL.createObjectURL(f));
      onSubmitted?.({
        id: res.id,
        title: values.title.trim(),
        author: values.team.trim() ? `${values.name.trim()} and team` : values.name.trim(),
        location: `${values.city.trim()}, ${values.country.trim()}`,
        category: category.id,
        description: values.description.trim(),
        link: values.link.trim(),
        image: previews[0] || null,
        images: previews,
        date: new Date().toISOString(),
        isNew: true,
      });
    } catch (err) {
      setServerError(err.message);
      setStatus('error');
    }
  };

  const reset = () => {
    setValues(INITIAL);
    setTouched({});
    setStatus('idle');
    setResult(null);
  };

  if (status === 'sent') {
    return (
      <div className={styles.success} role="status">
        <span className={styles.successIcon}>
          <Icon name="check" size={28} />
        </span>
        <h3>Thank you, {values.name.split(' ')[0]}. Your entry is in.</h3>
        <p>
          We received <strong>“{values.title}”</strong> in {category.label}. Keep this reference: <strong className={styles.ref}>{result?.id}</strong>
        </p>
        <p>Your entry is now in the gallery. Winners will be announced on International Mountain Day, 12 December. Although the mountain day is on 11
          December, we will announce the winners on 12 December to give our team time to review all entries and select the winners. We will also contact the winners directly via email or phone.
        </p>
        <div className={styles.successActions}>
          <button type="button" className="btn btn--primary" onClick={() => document.getElementById('entries')?.scrollIntoView({ behavior: 'smooth' })}>
            See it in the gallery <Icon name="arrow-right" size={16} />
          </button>
          <button type="button" className="btn btn--glass" onClick={reset}>
            Enter another category
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      {/* Honeypot — hidden from people and screen readers, tempting to bots */}
      <div className={styles.trap} aria-hidden="true">
        <label htmlFor="entry-website">Website</label>
        <input id="entry-website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={update} />
      </div>

      {/* ── About you ─────────────────────────────────────────────── */}
      <fieldset className={styles.group}>
        <legend>About you</legend>
        <div className={styles.rowWide}>
          <div className="field">
            <label htmlFor="entry-name">Full name</label>
            <input className="input" type="text" autoComplete="name" placeholder="Amina Baig" {...field('name')} />
            <p id="entry-name-error" className="field-error">{show('name')}</p>
          </div>
          <div className="field">
            <label htmlFor="entry-age">Age</label>
            <input className="input" type="number" inputMode="numeric" min={3} max={120} placeholder="24" {...field('age')} />
            <p id="entry-age-error" className="field-error">{show('age')}</p>
          </div>
        </div>
        <div className={styles.row}>
          <div className="field">
            <label htmlFor="entry-country">Country of residence</label>
            <input className="input" type="text" autoComplete="country-name" placeholder="Pakistan" {...field('country')} />
            <p id="entry-country-error" className="field-error">{show('country')}</p>
          </div>
          <div className="field">
            <label htmlFor="entry-city">City or town</label>
            <input className="input" type="text" autoComplete="address-level2" placeholder="Karimabad, Hunza" {...field('city')} />
            <p id="entry-city-error" className="field-error">{show('city')}</p>
          </div>
        </div>
        <div className={styles.row}>
          <div className="field">
            <label htmlFor="entry-email">Email</label>
            <input className="input" type="email" autoComplete="email" placeholder="amina@example.com" {...field('email')} />
            <p id="entry-email-error" className="field-error">{show('email')}</p>
          </div>
          <div className="field">
            <label htmlFor="entry-phone">
              Contact number <span className={styles.optional}>(if no email)</span>
            </label>
            <input className="input" type="tel" autoComplete="tel" placeholder="+92 300 1234567" {...field('phone')} />
            <p id="entry-phone-error" className="field-error">{show('phone')}</p>
          </div>
        </div>
      </fieldset>

      {/* ── Your entry ────────────────────────────────────────────── */}
      <fieldset className={styles.group}>
        <legend>Your entry</legend>
        {/* Category chooser: one equal column per category */}
        <div className={styles.cats} role="radiogroup" aria-describedby="entry-category-error" style={{ '--cols': COMPETITION.categories.length }}>
          {COMPETITION.categories.map((c, i) => (
            <label key={c.id} className={`${styles.cat} ${values.category === c.id ? styles.catActive : ''}`}>
              <input
                type="radio"
                name="category"
                value={c.id}
                id={i === 0 ? 'entry-category' : undefined}
                checked={values.category === c.id}
                onChange={() => setValues((v) => ({ ...v, category: c.id, files: v.files.slice(0, c.maxFiles) }))}
                onBlur={blur}
              />
              <Icon name={c.icon} size={20} />
              <span>
                <span className={styles.catNum}>Category {c.number}</span>
                {c.short}
              </span>
            </label>
          ))}
        </div>
        <p id="entry-category-error" className="field-error">{show('category')}</p>

        <div className="field">
          <label htmlFor="entry-title">Title of your entry</label>
          <input className="input" type="text" maxLength={120} placeholder="Where the ice used to reach" {...field('title')} />
          <p id="entry-title-error" className="field-error">{show('title')}</p>
        </div>

        <div className="field">
          <label htmlFor="entry-description">
            Description{' '}
            <span className={styles.optional}>
              ({category ? `${category.words[0]}–${category.words[1]} words` : 'choose a category first'})
            </span>
          </label>
          <textarea
            className={`input ${styles.textarea}`}
            rows={5}
            placeholder="Explain your idea, the story behind it and how it connects to “Vanishing Ice, Rising Voices”."
            {...field('description')}
          />
          <div className={styles.meta}>
            <p id="entry-description-error" className="field-error">{show('description')}</p>
            {category && (
              <span className={`${styles.counter} ${descWords > category.words[1] ? styles.over : ''}`}>
                {descWords} / {category.words[0]}–{category.words[1]} words
              </span>
            )}
          </div>
        </div>

        {category?.placeDate && (
          <div className="field">
            <label htmlFor="entry-placeDate">Where and when were the photos taken?</label>
            <input className="input" type="text" maxLength={160} placeholder="Passu Glacier, Gojal · August 2026" {...field('placeDate')} />
            <p id="entry-placeDate-error" className="field-error">{show('placeDate')}</p>
          </div>
        )}

        {category?.team && (
          <div className="field">
            <label htmlFor="entry-team">
              Team members <span className={styles.optional}>(optional, up to four others)</span>
            </label>
            <input className="input" type="text" maxLength={240} placeholder="Names of the other team members" {...field('team')} />
            <p id="entry-team-error" className="field-error" />
          </div>
        )}

        {/* Link first for video, files first otherwise */}
        {category?.link === 'main' && <LinkField field={field} show={show} main />}

        {/* File drop zone */}
        <div className="field">
          <span className={styles.label} id="entry-files-label">
            {category?.link === 'main' ? 'Or upload photos' : `Upload your ${category?.maxFiles > 1 ? 'photos' : 'file'}`}{' '}
            <span className={styles.optional}>(optional if you paste a link)</span>
          </span>
          <div
            className={`${styles.drop} ${dragging ? styles.dragging : ''} ${show('files') ? styles.dropError : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              if (category) addFiles(e.dataTransfer.files);
            }}
          >
            <input
              ref={fileInput}
              id="entry-files"
              type="file"
              className={styles.fileInput}
              accept={category?.accept}
              multiple={category?.maxFiles > 1}
              disabled={!category || values.files.length >= (category?.maxFiles ?? 1)}
              aria-labelledby="entry-files-label"
              aria-describedby="entry-files-hint entry-files-error"
              onChange={(e) => addFiles(e.target.files)}
            />
            {values.files.length > 0 && (
              <ul className={styles.fileList}>
                {values.files.map((f, i) => (
                  <li key={`${f.name}-${i}`} className={styles.chosen}>
                    <Icon name="file" size={20} />
                    <span className={styles.fileName}>{f.name}</span>
                    <span className={styles.fileSize}>{(f.size / 1048576).toFixed(1)} MB</span>
                    <button type="button" className={styles.remove} onClick={() => removeFile(i)} aria-label={`Remove ${f.name}`}>
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {values.files.length < (category?.maxFiles ?? 1) && (
              <label htmlFor="entry-files" className={styles.dropInner}>
                <Icon name="upload" size={26} />
                <strong>
                  {!category
                    ? 'Choose a category first'
                    : values.files.length
                      ? `Add more (${values.files.length} of ${category.maxFiles})`
                      : 'Drop files here or tap to choose'}
                </strong>
              </label>
            )}
          </div>
          <p id="entry-files-hint" className={styles.hint}>
            {category ? `${category.fileHint}. Up to ${COMPETITION.maxFileMB} MB in total.` : `Up to ${COMPETITION.maxFileMB} MB in total`}
          </p>
          <p id="entry-files-error" className="field-error">{show('files')}</p>
        </div>

        {category && category.link !== 'main' && <LinkField field={field} show={show} />}
      </fieldset>

      {/* ── Declarations ──────────────────────────────────────────── */}
      <fieldset className={styles.group}>
        <legend>Declarations</legend>
        {[
          isMinor && ['guardian', 'I am under 18 and my parent or legal guardian has given permission for this entry.'],
          ['original', 'This entry is my (or my team’s) original work. It is not AI-generated, and documentary photos are not AI-altered.'],
          ['permissions', 'I have permission from identifiable people and for any third-party music, footage or materials, and I have credited them.'],
          [
            'rules',
            COMPETITION.guideUrl ? (
              <>
                I accept the terms of the{' '}
                <a href={COMPETITION.guideUrl} target="_blank" rel="noopener noreferrer">
                  Participant guide
                </a>
                , including display of my entry with credit by Save the Third Pole.
              </>
            ) : (
              'I accept the competition terms, including display of my entry with credit by Save the Third Pole.'
            ),
          ],
        ]
          .filter(Boolean)
          .map(([name, text]) => (
            <div key={name}>
              <div className={styles.check}>
                <input
                  id={`entry-${name}`}
                  name={name}
                  type="checkbox"
                  checked={values[name]}
                  onChange={update}
                  onBlur={blur}
                  aria-invalid={Boolean(show(name))}
                  aria-describedby={`entry-${name}-error`}
                />
                <label htmlFor={`entry-${name}`}>{text}</label>
              </div>
              <p id={`entry-${name}-error`} className="field-error">{show(name)}</p>
            </div>
          ))}
      </fieldset>

      {status === 'error' && (
        <p className={styles.serverError} role="alert">
          {serverError}
        </p>
      )}

      <button type="submit" className={`btn btn--primary ${styles.submit}`} disabled={status === 'sending'}>
        {status === 'sending' ? (values.files.length > 1 ? `Uploading ${values.files.length} files…` : 'Uploading your entry…') : 'Submit entry'}
        {status !== 'sending' && <Icon name="arrow-right" size={16} />}
      </button>
      <p className={styles.privacy}>Your details and entry are stored in Save the Third Pole’s Google Drive and used only for this competition. Your email, phone and age are never shown on the website.</p>
    </form>
  );
}

/** Link input; `main` makes it the primary way to enter (video category). */
function LinkField({ field, show, main = false }) {
  return (
    <div className="field">
      <label htmlFor="entry-link">
        {main ? 'Video link' : 'Or paste a link'}{' '}
        <span className={styles.optional}>{main ? '(unlisted YouTube or Google Drive, max. 3 minutes)' : '(e.g. Google Drive)'}</span>
      </label>
      <input className="input" type="url" inputMode="url" placeholder={main ? 'https://youtu.be/…' : 'https://drive.google.com/…'} {...field('link')} />
      <p className={styles.hint}>Check the link opens without signing in: on Google Drive, set sharing to “Anyone with the link can view”.</p>
      <p id="entry-link-error" className="field-error">{show('link')}</p>
    </div>
  );
}
