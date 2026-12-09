// src/components/admin/ThumbnailUploader.jsx
import { useRef, useState } from 'react';
import { Film, Image as ImageIcon, Upload, X } from 'lucide-react';
import { supabase } from '../../services/supabaseClient';
import './ThumbnailUploader.css';

export default function ThumbnailUploader({
  label,
  hint,
  value = '',
  onChange,
  folder = 'general',
  aspect = 'portrait', // 'portrait' | 'square'
  mediaType = 'image', // 'image' | 'video'
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');

  const isVideo = mediaType === 'video';
  const defaultHint = isVideo
    ? 'MP4 or WebM clip (3–6s, max 12 MB)'
    : 'JPG, PNG or WebP (max 5 MB)';
  const acceptAttr = isVideo
    ? 'video/mp4,video/webm'
    : 'image/jpeg,image/png,image/webp';
  const maxBytes = isVideo ? 12 * 1024 * 1024 : 5 * 1024 * 1024;

  const uploadFile = async (file) => {
    if (!file) return;
    setError('');

    const validType = isVideo
      ? file.type.startsWith('video/')
      : file.type.startsWith('image/');

    if (!validType) {
      setError(
        isVideo
          ? 'Please select a short MP4 or WebM video clip.'
          : 'Please select an image file (JPG, PNG, or WebP).'
      );
      return;
    }

    if (file.size > maxBytes) {
      setError(isVideo ? 'Video clip must be under 12 MB.' : 'Image must be under 5 MB.');
      return;
    }

    if (!supabase) {
      setError('Supabase client is not configured.');
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || (isVideo ? 'mp4' : 'jpg');
      const safeBase = file.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[^a-zA-Z0-9-_]/g, '-')
        .slice(0, 32);
      const filePath = `${folder}/${Date.now()}-${safeBase || 'asset'}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('thumbnails')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('thumbnails')
        .getPublicUrl(filePath);

      if (urlData?.publicUrl) {
        onChange(urlData.publicUrl);
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'Upload failed. Check Storage bucket permissions.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };

  return (
    <div className="uploader-field">
      {label && (
        <div className="uploader-field__header">
          <span className="uploader-field__label">{label}</span>
          <span className="uploader-field__hint">{hint || defaultHint}</span>
        </div>
      )}

      <div
        className={`uploader-box ${dragOver ? 'is-dragover' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <div
          className={`uploader-preview ${
            aspect === 'square' ? 'uploader-preview--square' : ''
          }`}
        >
          {value ? (
            isVideo ? (
              <video
                src={value}
                className="uploader-preview__img"
                muted
                loop
                autoPlay
                playsInline
              />
            ) : (
              <img src={value} alt={label || 'Preview'} className="uploader-preview__img" />
            )
          ) : isVideo ? (
            <Film size={20} />
          ) : (
            <ImageIcon size={20} />
          )}
        </div>

        <div className="uploader-controls">
          <div className="uploader-actions">
            <input
              ref={inputRef}
              type="file"
              accept={acceptAttr}
              hidden
              onChange={(e) => uploadFile(e.target.files?.[0])}
            />

            <button
              type="button"
              className="uploader-btn"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              <Upload size={13} />
              {uploading
                ? 'Uploading...'
                : value
                ? isVideo
                  ? 'Replace Clip'
                  : 'Replace Photo'
                : isVideo
                ? 'Upload MP4 Clip'
                : 'Upload Photo'}
            </button>

            {value && (
              <button
                type="button"
                className="uploader-btn uploader-btn--ghost"
                disabled={uploading}
                onClick={() => onChange('')}
              >
                <X size={13} /> Clear
              </button>
            )}
          </div>

          <input
            type="url"
            className="uploader-url-input"
            placeholder={
              isVideo
                ? 'Or paste direct .mp4 video URL...'
                : 'Or paste direct image URL...'
            }
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
          />

          {error && <span className="uploader-error">{error}</span>}
        </div>
      </div>
    </div>
  );
}