import { useEffect, useRef, useState } from 'react';
import { AlertIcon, UploadIcon, XIcon } from './icons.jsx';

const MAX_IMAGE_MB = 8;
const MAX_CHARS = 20000;
const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp', 'image/heic', 'image/heif'];
const COUNTS = [3, 5, 7, 10];
const DIFFICULTIES = [
  { value: 'mixed', label: 'Mixed' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

function Segmented({ label, options, value, onChange, disabled }) {
  return (
    <div>
      <span className="label" id={`${label}-label`}>{label}</span>
      <div className="segmented" role="radiogroup" aria-labelledby={`${label}-label`}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            disabled={disabled}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function formatSize(bytes) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

export default function NoteInput({ notes, onNotesChange, onSubmit, onCancel, loading, hasQuiz }) {
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState('mixed');
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  function pickFile(file) {
    setError('');
    if (!file) return;
    // Client-side validation before any API call.
    if (!ACCEPTED.includes(file.type)) return setError('Use a PNG, JPEG, WEBP or HEIC image.');
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) return setError(`That image is ${formatSize(file.size)}. Use one under ${MAX_IMAGE_MB} MB.`);
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  }

  function clearImage() {
    setImageFile(null);
    setPreview('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!notes.trim() && !imageFile) {
      setError('Add some notes or a photo of your notes first.');
      textareaRef.current?.focus();
      return;
    }
    setError('');
    onSubmit({ notes, imageFile, numQuestions, difficulty });
  }

  return (
    <form className="card card-body form" onSubmit={handleSubmit} noValidate>
      <div>
        <h2 className="card-title">Your notes</h2>
        <p className="card-sub">Works best with one lecture or topic at a time.</p>
      </div>

      <div>
        <label className="label" htmlFor="notes">Lecture notes</label>
        <textarea
          id="notes"
          ref={textareaRef}
          className="textarea"
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Paste your notes, e.g. Newton's second law: F = ma…"
          maxLength={MAX_CHARS}
          aria-invalid={Boolean(error) && !notes.trim() && !imageFile}
        />
        <div className="field-foot">
          {notes ? (
            <button type="button" className="link" onClick={() => onNotesChange('')} disabled={loading}>Clear</button>
          ) : <span />}
          <span className="hint">{notes.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}</span>
        </div>
      </div>

      <div>
        <span className="label">Photo of notes <span className="hint">(optional)</span></span>
        {imageFile ? (
          <div className="file-row">
            <img src={preview} alt="Preview of your uploaded notes" />
            <div className="file-name">
              {imageFile.name}
              <span className="file-size">{formatSize(imageFile.size)}</span>
            </div>
            <button type="button" className="icon-btn" onClick={clearImage} aria-label="Remove image" disabled={loading}>
              <XIcon />
            </button>
          </div>
        ) : (
          <label
            className={`dropzone ${dragging ? 'dragging' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); pickFile(e.dataTransfer.files[0]); }}
          >
            <input
              type="file"
              className="sr-only"
              accept={ACCEPTED.join(',')}
              onChange={(e) => { pickFile(e.target.files[0]); e.target.value = ''; }}
              disabled={loading}
            />
            <span className="dropzone-icon"><UploadIcon /></span>
            <span className="dropzone-text">
              <strong>Add a photo of your notes</strong>
              <span>PNG, JPEG, WEBP or HEIC · up to {MAX_IMAGE_MB} MB</span>
            </span>
          </label>
        )}
      </div>

      <Segmented
        label="Questions"
        options={COUNTS.map((n) => ({ value: n, label: String(n) }))}
        value={numQuestions}
        onChange={setNumQuestions}
        disabled={loading}
      />
      <Segmented label="Difficulty" options={DIFFICULTIES} value={difficulty} onChange={setDifficulty} disabled={loading} />

      {error && (
        <div className="field-error" role="alert">
          <AlertIcon />
          {error}
        </div>
      )}

      <div className="actions">
        {/* Once a quiz is on screen, answering it is the primary action. */}
        <button type="submit" className={`btn btn-lg btn-block ${hasQuiz ? '' : 'btn-primary'}`} disabled={loading}>
          {loading && <span className="spinner" />}
          {loading ? 'Generating…' : hasQuiz ? 'Generate a new quiz' : 'Generate quiz'}
        </button>
        {loading && <button type="button" className="btn btn-lg" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
