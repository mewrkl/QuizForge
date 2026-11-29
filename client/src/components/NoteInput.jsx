import { useEffect, useState } from 'react';

const MAX_IMAGE_MB = 8;
const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp', 'image/heic', 'image/heif'];

export default function NoteInput({ onSubmit, onCancel, loading }) {
  const [notes, setNotes] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState('mixed');
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState('');

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  function pickFile(file) {
    setFileError('');
    if (!file) return;
    // Client-side validation before any API call (test case: oversized upload).
    if (!ACCEPTED.includes(file.type)) return setFileError('Use a PNG, JPEG, WEBP or HEIC image.');
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) return setFileError(`Image is over ${MAX_IMAGE_MB} MB.`);
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  }

  function clearImage() {
    setImageFile(null);
    setPreview('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!notes.trim() && !imageFile) return setFileError('Add some notes or a photo first.');
    onSubmit({ notes, imageFile, numQuestions, difficulty });
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <label htmlFor="notes">Lecture notes</label>
      <textarea
        id="notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Paste your notes here, e.g. Newton's second law: F = ma..."
        rows={9}
        maxLength={20000}
      />
      <div className="hint">{notes.length.toLocaleString()} / 20,000 characters</div>

      <label>Photo of notes (optional)</label>
      {preview ? (
        <div className="preview">
          <img src={preview} alt="Uploaded notes preview" />
          <button type="button" className="link" onClick={clearImage}>Remove image</button>
        </div>
      ) : (
        <label
          className={`dropzone ${dragging ? 'dragging' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); pickFile(e.dataTransfer.files[0]); }}
        >
          <input type="file" accept={ACCEPTED.join(',')} onChange={(e) => pickFile(e.target.files[0])} hidden />
          Drag and drop an image, or <span className="link">browse</span>
        </label>
      )}

      <div className="row">
        <div>
          <label htmlFor="num">Questions</label>
          <select id="num" value={numQuestions} onChange={(e) => setNumQuestions(Number(e.target.value))}>
            {[3, 5, 7, 10].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="diff">Difficulty</label>
          <select id="diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="mixed">Mixed</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </div>

      {fileError && <div className="alert small" role="alert">{fileError}</div>}

      <div className="actions">
        <button type="submit" className="primary" disabled={loading}>
          {loading ? 'Generating…' : 'Generate quiz'}
        </button>
        {loading && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
