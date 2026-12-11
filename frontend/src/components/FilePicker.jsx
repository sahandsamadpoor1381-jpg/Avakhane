import { useEffect, useId, useRef, useState } from 'react';

function readableSize(bytes) {
  if (!Number.isFinite(bytes)) return '';
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}

/** Input is kept accessible; the selected File is held in the parent for FormData. */
export default function FilePicker({ label, file, onChange, accept, maxBytes, kind, required = false }) {
  const inputId = useId();
  const inputRef = useRef(null);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState('');
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (kind !== 'image' || !file) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [kind, file]);

  function choose(nextFile) {
    setError('');
    if (!nextFile) { onChange(null); return; }
    const name = nextFile.name.toLowerCase();
    const allowed = kind === 'audio' ? name.endsWith('.mp3') : /\.(png|jpe?g|webp)$/.test(name);
    if (!allowed) {
      setError(kind === 'audio' ? 'فقط فایل MP3 انتخاب کن.' : 'کاور باید PNG، JPEG یا WebP باشد.');
      onChange(null);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    if (nextFile.size > maxBytes) {
      setError(`حجم فایل نباید از ${readableSize(maxBytes)} بیشتر باشد.`);
      onChange(null);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    onChange(nextFile);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    const nextFile = event.dataTransfer.files?.[0];
    if (nextFile) choose(nextFile);
  }

  return (
    <div className="file-field">
      <label className="file-label" htmlFor={inputId}>{label}{required && <span aria-hidden="true"> *</span>}</label>
      <div className={`file-dropzone ${dragging ? 'is-dragging' : ''}`} onDragEnter={(event) => { event.preventDefault(); setDragging(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false); }} onDrop={handleDrop}>
        <input id={inputId} ref={inputRef} type="file" accept={accept} required={required && !file} onChange={(event) => choose(event.target.files?.[0] ?? null)} aria-describedby={`${inputId}-help`} />
        <label className="file-dropzone-content" htmlFor={inputId}>
          <span aria-hidden="true" className="file-glyph">{kind === 'audio' ? '♫' : '▧'}</span>
          <span className="file-choose-text">{file ? 'تغییر فایل' : 'انتخاب فایل'}</span>
          <span id={`${inputId}-help`} className="file-help">یا فایل را اینجا رها کن · حداکثر {readableSize(maxBytes)}</span>
        </label>
      </div>
      {file && <div className="file-selection" role="status">
        {preview && <img className="file-preview" src={preview} alt="پیش‌نمایش کاور انتخاب‌شده" />}
        <span className="file-selection-name" dir="auto">{file.name}</span>
        <span className="file-size">{readableSize(file.size)}</span>
        <button type="button" className="file-clear" onClick={() => { if (inputRef.current) inputRef.current.value = ''; choose(null); }}>حذف انتخاب</button>
      </div>}
      {error && <p className="inline-error" role="alert">{error}</p>}
    </div>
  );
}
