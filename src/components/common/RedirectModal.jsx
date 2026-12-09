// src/components/common/RedirectModal.jsx
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, ShieldCheck, X } from 'lucide-react';
import MagneticButton from './MagneticButton';
import './RedirectModal.css';

const SESSION_KEY = 'ugc_portfolio_skip_redirect_prompt';

const PLATFORM_NAMES = {
  instagram: 'Instagram',
  youtube: 'YouTube',
  tiktok: 'TikTok',
};

export function triggerReelWithPermission(reel, setPendingReel) {
  if (!reel?.video_url) return;
  const skipPrompt = sessionStorage.getItem(SESSION_KEY) === 'true';
  if (skipPrompt) {
    window.open(reel.video_url, '_blank', 'noopener,noreferrer');
  } else {
    setPendingReel(reel);
  }
}

export default function RedirectModal({ reel, creatorName = 'this creator', onClose }) {
  const [dontAskAgain, setDontAskAgain] = useState(false);

  useEffect(() => {
    if (!reel) return;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [reel, onClose]);

  const platformLabel = PLATFORM_NAMES[reel?.platform] || 'External Platform';

  const handleConfirmRedirect = () => {
    if (!reel?.video_url) return;
    if (dontAskAgain) {
      sessionStorage.setItem(SESSION_KEY, 'true');
    }
    window.open(reel.video_url, '_blank', 'noopener,noreferrer');
    onClose?.();
  };

  return (
    <AnimatePresence>
      {reel && (
        <motion.div
          className="redirect-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="redirect-modal-title"
        >
          <motion.div
            className="redirect-dialog"
            initial={{ opacity: 0, y: 22, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="redirect-dialog__close"
              onClick={onClose}
              aria-label="Close permission dialog"
            >
              <X size={18} />
            </button>

            <div className="redirect-dialog__badge">
              <ShieldCheck size={14} />
              <span>External Link Permission</span>
            </div>

            <h3 id="redirect-modal-title" className="redirect-dialog__title">
              Watch full reel on {platformLabel}?
            </h3>

            <p className="redirect-dialog__body">
              You are about to leave {creatorName}’s portfolio to open this video in a new tab on {platformLabel}.
            </p>

            <div className="redirect-dialog__reel-box">
              <div className="redirect-dialog__reel-title">{reel.title}</div>
              <div className="redirect-dialog__reel-url">{reel.video_url}</div>
            </div>

            <label className="redirect-dialog__remember">
              <input
                type="checkbox"
                checked={dontAskAgain}
                onChange={(e) => setDontAskAgain(e.target.checked)}
              />
              <span>Don’t ask again during this visit</span>
            </label>

            <div className="redirect-dialog__actions">
              <MagneticButton variant="glass" onClick={onClose}>
                Stay Here
              </MagneticButton>
              <MagneticButton variant="primary" onClick={handleConfirmRedirect}>
                Continue to {platformLabel} <ExternalLink size={15} />
              </MagneticButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}