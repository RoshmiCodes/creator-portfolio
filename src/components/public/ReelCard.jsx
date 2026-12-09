// src/components/public/ReelCard.jsx
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Film, Play, Sparkles } from 'lucide-react';
import './ReelCard.css';

function formatPlatformName(platform = 'instagram') {
  const lower = platform.toLowerCase();
  if (lower === 'youtube') return 'YouTube';
  if (lower === 'tiktok') return 'TikTok';
  return 'Instagram';
}

export default function ReelCard({ reel, onSelectReel, onSelect }) {
  const videoRef = useRef(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [reel?.thumbnail_url]);

  useEffect(() => {
    setVideoFailed(false);
  }, [reel?.preview_clip_url]);

  const hasVideo = Boolean(reel?.preview_clip_url) && !videoFailed;
  const hasImage = Boolean(reel?.thumbnail_url) && !imgFailed;
  const platformLabel = formatPlatformName(reel?.platform);

  useEffect(() => {
    const el = videoRef.current;
    if (!hasVideo || !el) return;
    el.muted = true;
    el.play().catch(() => {});
  }, [hasVideo, reel?.preview_clip_url]);

  const handleOpen = () => {
    const handler = onSelectReel || onSelect;
    if (handler) {
      handler(reel);
    } else if (reel?.video_url) {
      window.open(reel.video_url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <article
      className="reel-card"
      role="button"
      tabIndex={0}
      data-cursor="WATCH REEL"
      onClick={handleOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleOpen();
        }
      }}
    >
      <div className="reel-card__inner">
        {hasVideo ? (
          <video
            ref={videoRef}
            src={reel.preview_clip_url}
            poster={hasImage ? reel.thumbnail_url : undefined}
            className="reel-card__media"
            muted
            loop
            autoPlay
            playsInline
            preload="auto"
            onError={() => setVideoFailed(true)}
          />
        ) : hasImage ? (
          <img
            src={reel.thumbnail_url}
            alt={reel.title || 'UGC Reel cover'}
            className="reel-card__media"
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="reel-card__fallback" aria-hidden="true">
            <span className="reel-card__fallback-icon">
              <Film size={22} />
            </span>
            <span className="reel-card__fallback-label">
              {reel?.category || 'Beauty'}
            </span>
          </div>
        )}

        <div className="reel-card__badges">
          <span className="reel-card__platform">{platformLabel}</span>
          {reel?.is_featured && (
            <span className="reel-card__featured">
              <Sparkles size={12} />
              <span>Featured</span>
            </span>
          )}
        </div>

        <div className="reel-card__gradient" aria-hidden="true" />

        <div className="reel-card__content">
          <span className="reel-card__category">
            {(reel?.category || 'Beauty').toUpperCase()}
          </span>

          <h3 className="reel-card__title">{reel?.title}</h3>

          {reel?.description && (
            <p className="reel-card__desc">{reel.description}</p>
          )}

          <div className="reel-card__footer">
            <span className="reel-card__cta">
              Open on {platformLabel} <ArrowUpRight size={14} />
            </span>
            <span className="reel-card__play" aria-hidden="true">
              <Play size={15} fill="currentColor" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}