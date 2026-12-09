// src/components/admin/ReelEditorModal.jsx
import { useEffect, useState } from 'react';
import { AlertCircle, Save, Wand2, X } from 'lucide-react';
import ThumbnailUploader from './ThumbnailUploader';
import './ReelEditorModal.css';

const ALLOWED_CATEGORIES = ['Beauty', 'Skincare', 'Fashion'];

function detectPlatform(url = '') {
  const lower = String(url).toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('tiktok.com')) return 'tiktok';
  return 'instagram';
}

function normalizeCategory(raw = '') {
  const match = ALLOWED_CATEGORIES.find(
    (cat) => cat.toLowerCase() === String(raw || '').trim().toLowerCase()
  );
  return match || 'Beauty';
}

const EMPTY_REEL = {
  platform: 'instagram',
  video_url: '',
  thumbnail_url: '',
  preview_clip_url: '',
  title: '',
  description: '',
  category: 'Beauty',
  sort_order: 0,
  is_featured: true,
  status: 'published',
};

export default function ReelEditorModal({ isOpen, reel, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_REEL);
  const [fetchingMeta, setFetchingMeta] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (reel) {
      setForm({
        ...EMPTY_REEL,
        ...reel,
        platform: reel.platform || detectPlatform(reel.video_url || ''),
        video_url: reel.video_url || '',
        thumbnail_url: reel.thumbnail_url || '',
        preview_clip_url: reel.preview_clip_url || '',
        title: reel.title || '',
        description: reel.description || '',
        category: normalizeCategory(reel.category),
        sort_order: reel.sort_order ?? 0,
        is_featured: reel.is_featured ?? true,
        status: reel.status || 'published',
      });
    } else {
      setForm(EMPTY_REEL);
    }
  }, [isOpen, reel]);

  if (!isOpen) return null;

  const handleUrlChange = (url) => {
    setForm((prev) => ({
      ...prev,
      video_url: url,
      platform: url ? detectPlatform(url) : prev.platform,
    }));
  };

  const handleAutoFill = async () => {
    const cleanUrl = (form.video_url || '').trim();
    if (!cleanUrl) return;

    setFetchingMeta(true);
    setError('');

    try {
      const res = await fetch('/.netlify/functions/fetch-meta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: cleanUrl }),
      });

      if (!res.ok) throw new Error('Could not fetch preview automatically.');
      const meta = await res.json();

      const nextThumb =
        (form.thumbnail_url || '').trim() ||
        meta.thumbnail_url ||
        meta.image ||
        '';

      const nextClip =
        (form.preview_clip_url || '').trim() ||
        meta.preview_clip_url ||
        '';

      setForm((prev) => ({
        ...prev,
        title: (prev.title || '').trim() || meta.title || '',
        description: (prev.description || '').trim() || meta.description || '',
        thumbnail_url: nextThumb,
        preview_clip_url: nextClip,
      }));

      if (!nextThumb && !nextClip) {
        setError(
          'Instagram restricted automatic media extraction for this reel — upload a cover photo or MP4 clip below.'
        );
      } else if (nextThumb && !nextClip) {
        setError(
          'Cover photo loaded! Instagram did not expose the video stream for this link — upload a short MP4 clip below if you want motion preview.'
        );
      }
    } catch {
      setError(
        'Auto-fill could not read metadata from this link — upload the cover photo or MP4 clip below.'
      );
    } finally {
      setFetchingMeta(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanTitle = (form.title || '').trim();
    const cleanVideoUrl = (form.video_url || '').trim();
    const cleanThumbUrl = (form.thumbnail_url || '').trim();
    const cleanClipUrl = (form.preview_clip_url || '').trim();
    const cleanDesc = (form.description || '').trim();

    if (!cleanTitle || !cleanVideoUrl) {
      setError('Reel title and video link are required.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        ...(reel?.id ? { id: reel.id } : {}),
        platform: form.platform || 'instagram',
        video_url: cleanVideoUrl,
        thumbnail_url: cleanThumbUrl || null,
        preview_clip_url: cleanClipUrl || null,
        title: cleanTitle,
        description: cleanDesc,
        category: normalizeCategory(form.category),
        sort_order: Number(form.sort_order) || 0,
        is_featured: Boolean(form.is_featured),
        status: form.status || 'published',
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save reel.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
      <div className="admin-modal">
        <div className="admin-modal__header">
          <h3 className="admin-modal__title">
            {reel?.id ? 'Edit Reel Showcase' : 'Add New Reel'}
          </h3>
          <button
            type="button"
            className="admin-modal__close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form className="admin-modal__form" onSubmit={handleSubmit}>
          <div className="admin-field">
            <label className="admin-label">Reel / Short Video URL *</label>
            <div className="admin-url-row">
              <input
                type="url"
                required
                className="admin-input"
                placeholder="https://www.instagram.com/reel/..."
                value={form.video_url || ''}
                onChange={(e) => handleUrlChange(e.target.value)}
              />
              <button
                type="button"
                className="admin-autofill-btn"
                onClick={handleAutoFill}
                disabled={!(form.video_url || '').trim() || fetchingMeta}
              >
                <Wand2 size={14} />
                {fetchingMeta ? 'Reading...' : 'Auto-Fill'}
              </button>
            </div>
          </div>

          <div className="admin-grid-2">
            <div className="admin-field">
              <label className="admin-label">Platform</label>
              <select
                className="admin-select"
                value={form.platform || 'instagram'}
                onChange={(e) => setForm({ ...form, platform: e.target.value })}
              >
                <option value="instagram">Instagram Reel</option>
                <option value="youtube">YouTube Short</option>
                <option value="tiktok">TikTok</option>
              </select>
            </div>

            <div className="admin-field">
              <label className="admin-label">Category *</label>
              <select
                className="admin-select"
                value={form.category || 'Beauty'}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {ALLOWED_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-label">Headline Title *</label>
            <input
              type="text"
              required
              className="admin-input"
              placeholder="Dewy Glass Skin Morning Routine"
              value={form.title || ''}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Hook / Concept Summary</label>
            <textarea
              rows={2}
              className="admin-textarea"
              placeholder="3-second tactile texture hook + natural window-lit application."
              value={form.description || ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <ThumbnailUploader
            label="Vertical Cover Thumbnail (9:16)"
            value={form.thumbnail_url || ''}
            onChange={(url) => setForm({ ...form, thumbnail_url: url || '' })}
            folder="reels"
            aspect="portrait"
            mediaType="image"
          />

          <ThumbnailUploader
            label="Mini Looping Video Preview (Optional)"
            value={form.preview_clip_url || ''}
            onChange={(url) => setForm({ ...form, preview_clip_url: url || '' })}
            folder="clips"
            aspect="portrait"
            mediaType="video"
          />

          <div className="admin-grid-2">
            <div className="admin-field">
              <label className="admin-label">Display Order (0 = First)</label>
              <input
                type="number"
                className="admin-input"
                value={form.sort_order ?? 0}
                onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Visibility</label>
              <select
                className="admin-select"
                value={form.status || 'published'}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="published">Published (Live)</option>
                <option value="draft">Draft (Hidden)</option>
              </select>
            </div>
          </div>

          <div className="admin-check-row">
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={Boolean(form.is_featured)}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              />
              <span>Highlight as Featured Reel</span>
            </label>
          </div>

          {error && (
            <div className="admin-alert admin-alert--error">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="admin-modal__footer">
            <button type="button" className="admin-btn admin-btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
              <Save size={15} />
              {saving ? 'Saving...' : 'Save Reel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}