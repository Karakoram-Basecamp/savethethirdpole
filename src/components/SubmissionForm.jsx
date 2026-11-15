import { useMemo, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { COMPETITION } from '../data/competition.js';
import styles from './SubmissionForm.module.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_BYTES = COMPETITION.maxFileMB * 1024 * 1024;
const INITIAL = {
  name: '',
  email: '',
  location: '',
  category: '',
  title: '',
  description: '',
  text: '',
  file: null,
  minor: false,
  rights: false,
  rules: false,
  website: '', // honeypot: real visitors never see or fill this field
};

/** Reads a File as base64 (without the "data:...;base64," prefix). */
const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** Checks one file against the chosen category's allowed types. */
function fileProblem(file, category) {
  if (!file) return null;
  if (file.size > MAX_BYTES) return `This file is ${(file.size / 1048576).toFixed(1)} MB. The limit is ${COMPETITION.maxFileMB} MB; please compress it.`;
  const allowed = category?.accept.split(',').map((a) => a.trim().toLowerCase()) ?? [];
  const name = file.name.toLowerCase();
  const ok = allowed.some((a) =>
    a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? file.type.startsWith(a.slice(0, -1)) : file.type === a || (a === 'image/heic' && name.endsWith('.heic'))
  );
  return ok ? null : `This file type isn’t accepted for ${category.label}. Use ${category.fileHint.split(',')[0].replace(/ up to.*/, '')}.`;
}

/** validate — returns field → message for every problem. Pure, easy to test. */
export function validate(v, category) {
  const e = {};
  if (v.name.trim().length < 2) e.name = 'Enter your full name.';
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter an email address like name@example.com.';
  if (v.location.trim().length < 2) e.location = 'Tell us where you are based, e.g. Gilgit, Pakistan.';
  if (!category) e.category = 'Choose a category.';
  if (v.title.trim().length < 2) e.title = 'Give your entry a title.';
  if (category?.fileRequired && !v.file) e.file = 'Attach your entry.';
  if (category && !category.fileRequired && !v.file && v.text.trim().length < 40) e.file = 'Paste your text (at least 40 characters) or attach a file.';
  const fp = fileProblem(v.file, category);
  if (fp) e.file = fp;
  if (category?.id === 'writing' && v.text.trim().split(/\s+/).filter(Boolean).length > 800) e.text = 'Writing entries are limited to 800 words.';
  if (!v.rights) e.rights = 'Please confirm the work is yours and may be displayed.';
  if (!v.rules) e.rules = 'Please agree to the competition rules.';
  return e;
}

/**
 * sendEntry — posts the entry as JSON to the Google Apps Script web app,
 * which saves the file in Google Drive and logs a row in a Google Sheet.
 * Sent as text/plain so the browser makes a "simple" request (Apps Script
 * cannot answer CORS preflight requests).
 */
async function sendEntry(values, category) {
  const endpoint = COMPETITION.submitEndpoint;
  const isDemo = import.meta.env.DEV || import.meta.env.VITE_STATIC_PREVIEW === 'true';

  if (!endpoint) {
    if (isDemo) return new Promise((r) => setTimeout(() => r({ ok: true, id: 'DEMO-' + Date.now().toString(36).toUpperCase() }), 1400));
    throw new Error('Submissions are not connected yet. Please email your entry to us instead.');
  }

  const payload = {
    competition: COMPETITION.edition,
    name: values.name.trim(),
    email: values.email.trim(),
    location: values.location.trim(),
    category: category.label,
    title: values.title.trim(),
    description: values.description.trim(),
    text: values.text.trim(),
    minor: values.minor,
    website: values.website,
    file: values.file ? { name: values.file.name, type: values.file.type || 'application/octet-stream', data: await toBase64(values.file) } : null,
  };

  const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new Error(data.error || 'The entry could not be saved. Please try again in a few minutes.');
  return data;
}

/**
 * SubmissionForm — competition entry form.
 * Errors appear after a field is left or on submit; focus moves to the
 * first problem. Shows a reference number once the entry is saved.
 */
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
  const words = values.text.trim().split(/\s+/).filter(Boolean).length;

  const update = (e) => {
    const { name, value, type, checked } = e.target;
    setValues((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }));
  };
  const blur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));
  const setFile = (file) => {
    setValues((v) => ({ ...v, file: file || null }));
    setTouched((t) => ({ ...t, file: true }));
  };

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
      document.getElementById(first === 'file' ? 'entry-file' : `entry-${first}`)?.focus();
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
      // Images get a local preview; the Drive copy takes over on next refresh.
      const isImage = values.file && values.file.type.startsWith('image/') && !/heic/i.test(values.file.type);
      onSubmitted?.({
        id: res.id,
        title: values.title.trim(),
        author: values.name.trim(),
        location: values.location.trim(),
        category: category.id,
        description: values.description.trim(),
        text: values.text.trim(),
        image: isImage ? URL.createObjectURL(values.file) : null,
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
        <p>Your entry is now in the gallery. Winners will be announced on International Mountain Day, 11 December.</p>
        <div className={styles.successActions}>
          <button type="button" className="btn btn--primary" onClick={() => document.getElementById('entries')?.scrollIntoView({ behavior: 'smooth' })}>
            See it in the gallery <Icon name="arrow-right" size={16} />
          </button>
          <button type="button" className="btn btn--glass" onClick={reset}>
            Submit another entry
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

      <fieldset className={styles.group}>
        <legend>About you</legend>
        <div className={styles.row}>
          <div className="field">
            <label htmlFor="entry-name">Full name</label>
            <input className="input" type="text" autoComplete="name" placeholder="Amina Baig" {...field('name')} />
            <p id="entry-name-error" className="field-error">{show('name')}</p>
          </div>
          <div className="field">
            <label htmlFor="entry-email">Email</label>
            <input className="input" type="email" autoComplete="email" placeholder="amina@example.com" {...field('email')} />
            <p id="entry-email-error" className="field-error">{show('email')}</p>
          </div>
        </div>
        <div className="field">
          <label htmlFor="entry-location">Where are you based?</label>
          <input className="input" type="text" autoComplete="address-level2" placeholder="Karimabad, Hunza" {...field('location')} />
          <p id="entry-location-error" className="field-error">{show('location')}</p>
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend>Your entry</legend>
        {/* Category chooser as large radio cards */}
        <div className={styles.cats} role="radiogroup" aria-describedby="entry-category-error">
          {COMPETITION.categories.map((c, i) => (
            <label key={c.id} className={`${styles.cat} ${values.category === c.id ? styles.catActive : ''}`}>
              <input
                type="radio"
                name="category"
                value={c.id}
                id={i === 0 ? 'entry-category' : undefined}
                checked={values.category === c.id}
                onChange={(e) => {
                  update(e);
                  setValues((v) => ({ ...v, category: c.id, file: null }));
                }}
                onBlur={blur}
              />
              <Icon name={c.icon} size={20} />
              <span>{c.label}</span>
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
            Short description <span className={styles.optional}>(optional)</span>
          </label>
          <textarea className={`input ${styles.textarea}`} rows={3} maxLength={600} placeholder="Where and when was it made? What does it show?" {...field('description')} />
          <p id="entry-description-error" className="field-error" />
        </div>

        {category?.id === 'writing' && (
          <div className="field">
            <label htmlFor="entry-text">Your text</label>
            <textarea className={`input ${styles.textarea}`} rows={8} placeholder="Paste your poem, story or essay here, or attach a file below." {...field('text')} />
            <div className={styles.meta}>
              <p id="entry-text-error" className="field-error">{show('text')}</p>
              <span className={`${styles.counter} ${words > 800 ? styles.over : ''}`}>{words} / 800 words</span>
            </div>
          </div>
        )}

        {/* File drop zone */}
        <div className="field">
          <span className={styles.label} id="entry-file-label">
            {category?.fileRequired === false ? 'Attach a file (optional if you pasted your text)' : 'Upload your entry'}
          </span>
          <div
            className={`${styles.drop} ${dragging ? styles.dragging : ''} ${show('file') ? styles.dropError : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              setFile(e.dataTransfer.files[0]);
            }}
          >
            <input
              ref={fileInput}
              id="entry-file"
              type="file"
              className={styles.fileInput}
              accept={category?.accept}
              disabled={!category}
              aria-labelledby="entry-file-label"
              aria-describedby="entry-file-hint entry-file-error"
              onChange={(e) => setFile(e.target.files[0])}
            />
            {values.file ? (
              <div className={styles.chosen}>
                <Icon name="file" size={22} />
                <span className={styles.fileName}>{values.file.name}</span>
                <span className={styles.fileSize}>{(values.file.size / 1048576).toFixed(1)} MB</span>
                <button
                  type="button"
                  className={styles.remove}
                  onClick={() => {
                    setFile(null);
                    if (fileInput.current) fileInput.current.value = '';
                  }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <label htmlFor="entry-file" className={styles.dropInner}>
                <Icon name="upload" size={26} />
                <strong>{category ? 'Drop your file here or tap to choose' : 'Choose a category first'}</strong>
              </label>
            )}
          </div>
          <p id="entry-file-hint" className={styles.hint}>
            {category ? category.fileHint : `Up to ${COMPETITION.maxFileMB} MB`}
          </p>
          <p id="entry-file-error" className="field-error">{show('file')}</p>
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend>Permissions</legend>
        {[
          ['minor', 'I am under 18 and a parent or guardian has agreed to my entry. (Leave unticked if you are 18 or over.)'],
          ['rights', 'This is my own original work, and Save The Third Pole may display it with credit on its website and social media.'],
          [
            'rules',
            COMPETITION.guideUrl ? (
              <>
                I have read and agree to the{' '}
                <a href={COMPETITION.guideUrl} target="_blank" rel="noopener noreferrer">
                  instructions and Terms of Reference
                </a>
                .
              </>
            ) : (
              'I have read and agree to the competition rules.'
            ),
          ],
        ].map(([name, text]) => (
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
        {status === 'sending' ? 'Uploading your entry…' : 'Submit entry'}
        {status !== 'sending' && <Icon name="arrow-right" size={16} />}
      </button>
      <p className={styles.privacy}>Your name, email and entry are stored in Save The Third Pole’s Google Drive and used only for this competition.</p>
    </form>
  );
}
