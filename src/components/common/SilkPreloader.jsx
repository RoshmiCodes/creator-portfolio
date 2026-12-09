// src/components/common/SilkPreloader.jsx
import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import './SilkPreloader.css';

export default function SilkPreloader({ creatorName = 'Creator Portfolio', onComplete }) {
  const rootRef = useRef(null);
  const [done, setDone] = useState(false);

  useLayoutEffect(() => {
    document.body.style.overflow = 'hidden';

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = '';
          setDone(true);
          onComplete?.();
        },
      });

      tl.fromTo(
        '.silk-preloader__inner',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' }
      )
        .to(
          '.silk-preloader__bar',
          { scaleX: 1, duration: 0.85, ease: 'power2.inOut' },
          '-=0.2'
        )
        .to('.silk-preloader__inner', {
          opacity: 0,
          y: -14,
          duration: 0.35,
          ease: 'power2.in',
        })
        .to(
          '.silk-curtain--front',
          { yPercent: -100, duration: 0.85, ease: 'expo.inOut' },
          '-=0.1'
        )
        .to(
          '.silk-curtain--back',
          { yPercent: -100, duration: 0.8, ease: 'expo.inOut' },
          '-=0.68'
        );
    }, rootRef);

    return () => {
      document.body.style.overflow = '';
      ctx.revert();
    };
  }, [onComplete]);

  if (done) return null;

  return (
    <div ref={rootRef} className="silk-preloader" aria-hidden="true">
      <div className="silk-curtain silk-curtain--back" />
      <div className="silk-curtain silk-curtain--front">
        <div className="silk-preloader__inner">
          <span className="silk-preloader__tag">UGC &bull; Editorial Portfolio</span>
          <h2 className="silk-preloader__title">{creatorName}</h2>
          <div className="silk-preloader__track">
            <div className="silk-preloader__bar" />
          </div>
        </div>
      </div>
    </div>
  );
}