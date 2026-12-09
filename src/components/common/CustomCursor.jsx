// src/components/common/CustomCursor.jsx
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import './CustomCursor.css';

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const visibleRef = useRef(false);
  const [label, setLabel] = useState('');
  const [isInteractive, setIsInteractive] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const el = cursorRef.current;
    if (!isFinePointer || !el) return;

    gsap.set(el, { xPercent: -50, yPercent: -50 });

    const xTo = gsap.quickTo(el, 'x', { duration: 0.26, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.26, ease: 'power3.out' });

    const hideCursor = () => {
      if (!visibleRef.current) return;
      visibleRef.current = false;
      setIsVisible(false);
      setLabel('');
      setIsInteractive(false);
    };

    const handleMove = (e) => {
      if (!visibleRef.current) {
        visibleRef.current = true;
        gsap.set(el, { x: e.clientX, y: e.clientY });
        setIsVisible(true);
      } else {
        xTo(e.clientX);
        yTo(e.clientY);
      }

      const target = e.target;
      if (!(target instanceof Element)) return;

      const labelEl = target.closest('[data-cursor]');
      if (labelEl) {
        const nextLabel = labelEl.getAttribute('data-cursor') || '';
        setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
        setIsInteractive(false);
        return;
      }

      setLabel((prev) => (prev === '' ? prev : ''));
      const clickable = Boolean(
        target.closest('a, button, input, textarea, select, [role="button"]')
      );
      setIsInteractive((prev) => (prev === clickable ? prev : clickable));
    };

    const handleVisibilityChange = () => {
      if (document.hidden) hideCursor();
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', hideCursor);
    window.addEventListener('blur', hideCursor);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.documentElement.removeEventListener('mouseleave', hideCursor);
      window.removeEventListener('blur', hideCursor);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      gsap.killTweensOf(el);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className={`custom-cursor ${isVisible ? 'is-visible' : ''} ${
        isInteractive ? 'is-interactive' : ''
      } ${label ? 'has-label' : ''}`}
      aria-hidden="true"
    >
      {label && <span className="custom-cursor__label">{label}</span>}
    </div>
  );
}