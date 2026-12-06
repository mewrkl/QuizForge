import { useEffect, useRef, useState } from 'react';
import { AlertIcon, FileIcon, ImageIcon, UploadIcon, XIcon } from './icons.jsx';
import RecentList from './RecentList.jsx';

// Photos are shrunk in the browser before upload, so they may start larger.
// PDFs are sent as-is and must fit the hosting request limit (~4.5 MB after base64).
const MAX_PHOTO_MB = 20;
const MAX_PDF_MB = 3;
const MAX_CHARS = 20000;
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/heic', 'image/heif'];
const TABS = [
  { id: 'text', label: 'Text' },
  { id: 'photo', label: 'Photo' },
  { id: 'pdf', label: 'PDF' },
];
const COUNTS = [3, 5, 7, 10];
const DIFFICULTIES = [
  { value: 'mixed', label: 'Mixed' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

function formatSize(bytes) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function PillGroup({ label, options, value, onChange }) {
  const id = `pg-${label.toLowerCase()}`;
  return (
    <div className="field">
      <span className="field-label" id={id}>{label}</span>
      <div className="pills" role="radiogroup" aria-labelledby={id}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            className="pill"
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Dropzone({ kind, file, onPick, onClear }) {
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (!file || kind !== 'photo') return setPreview('');
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file, kind]);

  if (file) {
    return (
      <div className="file-row">
        {preview ? <img src={preview} alt="" className="file-thumb" /> : <span className="file-icon"><FileIcon size={22} /></span>}
        <div className="file-meta">
          <span className="file-name">{file.name}</span>
          <span className="file-size">{formatSize(file.size)}</span>
        </div>
        <button type="button" className="icon-btn" onClick={onClear} aria-label={`Remove ${file.name}`}>
          <XIcon />
        </button>
      </div>
    );
  }

  const isPhoto = kind === 'photo';
  return (
    <label
      className={`dropzone${dragging ? ' is-dragging' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); onPick(e.dataTransfer.files[0]); }}
    >
      <input
        type="file"
        className="sr-only"
        accept={isPhoto ? IMAGE_TYPES.join(',') : 'application/pdf'}
        onChange={(e) => { onPick(e.target.files[0]); e.target.value = ''; }}
      />
      <span className="dropzone-icon">{isPhoto ? <ImageIcon size={24} /> : <UploadIcon />}</span>
      <span className="dropzone-title">{isPhoto ? 'Add a photo of your notes' : 'Upload your slides or handout'}</span>
      <span className="dropzone-hint">
        {isPhoto ? 'Handwritten notes, the board, or a slide' : 'PDF'} · up to {isPhoto ? MAX_PHOTO_MB : MAX_PDF_MB} MB
      </span>
    </label>
  );
}

export default function HomeScreen({ form, setForm, onSubmit, recent, onOpenRecent, recentRef, notice }) {
  const [error, setError] = useState('');
  const textareaRef = useRef(null);
  const { tab, notes, photo, pdf, numQuestions, difficulty } = form;
  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  const activeFile = tab === 'photo' ? photo : tab === 'pdf' ? pdf : null;
  const hasContent = tab === 'text' ? notes.trim().length > 0 : Boolean(activeFile);

  function pick(kind, file) {
    setError('');
    if (!file) return;
    const okType = kind === 'photo' ? IMAGE_TYPES.includes(file.type) : file.type === 'application/pdf';
    if (!okType) return setError(kind === 'photo' ? 'Use a PNG, JPEG, WEBP or HEIC photo.' : 'Use a PDF file. For PowerPoint, save it as PDF first.');
    const maxMb = kind === 'photo' ? MAX_PHOTO_MB : MAX_PDF_MB;
    if (file.size > maxMb * 1024 * 1024) return setError(`That file is ${formatSize(file.size)}. Use one under ${maxMb} MB.`);
    update({ [kind]: file });
  }

  function submit(e) {
    e.preventDefault();
    if (!hasContent) {
      setError(tab === 'text' ? 'Paste some notes first.' : `Add a ${tab === 'photo' ? 'photo' : 'PDF'} first.`);
      if (tab === 'text') textareaRef.current?.focus();
      return;
    }
    setError('');
    onSubmit();
  }

  return (
    <main className="page">
      <form className="card create-card" onSubmit={submit} noValidate>
        <h1 className="create-title">Make a practice quiz</h1>
        <p className="create-sub">Paste your notes, snap a photo, or upload your slides. You get questions with explanations in seconds.</p>

        {notice && (
          <div className="notice" role="alert">
            <AlertIcon />
            <div>
              <strong>{notice.title}</strong>
              <p>{notice.body}</p>
            </div>
          </div>
        )}

        <div className="tabs" role="tablist" aria-label="Notes source">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="tab-panel"
              className="tab"
              onClick={() => { setError(''); update({ tab: t.id }); }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="tab-panel">
          {tab === 'text' ? (
            <>
              <label htmlFor="notes" className="sr-only">Your notes</label>
              <textarea
                id="notes"
                ref={textareaRef}
                className="textarea"
                value={notes}
                maxLength={MAX_CHARS}
                onChange={(e) => update({ notes: e.target.value })}
                placeholder="Paste your notes here, e.g. Stack: LIFO (last in, first out). push(x) adds to the top…"
                aria-invalid={Boolean(error) && !notes.trim()}
              />
              <div className="field-foot">
                {notes ? <button type="button" className="link-btn link-btn-sm" onClick={() => update({ notes: '' })}>Clear</button> : <span />}
                <span className="counter">{notes.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}</span>
              </div>
            </>
          ) : (
            <Dropzone
              kind={tab}
              file={activeFile}
              onPick={(f) => pick(tab, f)}
              onClear={() => update({ [tab]: null })}
            />
          )}
        </div>

        <PillGroup
          label="Questions"
          options={COUNTS.map((n) => ({ value: n, label: String(n) }))}
          value={numQuestions}
          onChange={(v) => update({ numQuestions: v })}
        />
        <PillGroup label="Difficulty" options={DIFFICULTIES} value={difficulty} onChange={(v) => update({ difficulty: v })} />

        {error && (
          <p className="field-error" role="alert">
            <AlertIcon size={16} />
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-lg btn-block" aria-disabled={!hasContent}>
          Make quiz
        </button>
      </form>

      <RecentList ref={recentRef} items={recent} onOpen={onOpenRecent} />
    </main>
  );
}
