// src/components/public/LookbookStrip.jsx
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Aperture } from 'lucide-react';
import './LookbookStrip.css';

gsap.registerPlugin(ScrollTrigger);

const FALLBACK_FRAMES = [
  { url: '', tag: '01 • On Set', caption: 'Natural Window-Lit Storytelling' },
  { url: '', tag: '02 • Product Aesthetic', caption: 'Tactile Macro Framing' },
  { url: '', tag: '03 • Behind the Lens', caption: 'Authentic Daily Rituals' },
];

export default function LookbookStrip({ profile }) {
  const sectionRef = useRef(null);

  const frames =
    Array.isArray(profile?.editorial_photos?.lookbook) &&
    profile.editorial_photos.lookbook.length > 0
      ? profile.editorial_photos.lookbook.slice(0, 3)
      : FALLBACK_FRAMES;

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          '.lookbook-card__mask',
          { clipPath: 'inset(100% 0% 0% 0% round 20px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 20px)',
            duration: 1,
            stagger: 0.14,
            ease: 'expo.out',
            clearProps: 'clipPath',
            scrollTrigger: {
              trigger: '.lookbook-grid',
              start: 'top 82%',
              once: true,
            },
          }
        );

        gsap.from('.lookbook-card__img', {
          scale: 1.14,
          duration: 1.2,
          stagger: 0.14,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: '.lookbook-grid',
            start: 'top 82%',
            once: true,
          },
        });
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="lookbook" ref={sectionRef} className="lookbook-section section-spacing">
      <div className="container">
        <div className="lookbook-header">
          <div>
            <div className="eyebrow-pill lookbook-header__eyebrow">
              <Aperture size={14} />
              <span>Visual Lookbook</span>
            </div>
            <h2 className="section-heading">
              Soft light, <em>tactile</em> aesthetics.
            </h2>
          </div>

          <p className="lookbook-header__sub">
            A glimpse into the visual mood, color warmth, and natural framing brought to every brand shoot.
          </p>
        </div>

        <div className="lookbook-grid">
          {frames.map((frame, idx) => (
            <figure key={`lookbook-${idx}`} className="lookbook-card">
              <div className="lookbook-card__mask">
                {frame.url ? (
                  <img
                    src={frame.url}
                    alt={frame.caption || `Creator lookbook frame ${idx + 1}`}
                    className="lookbook-card__img"
                    loading="lazy"
                  />
                ) : (
                  <div className="lookbook-card__placeholder">
                    <span className="lookbook-card__placeholder-num">0{idx + 1}</span>
                    <span>Editorial Frame</span>
                  </div>
                )}

                <div className="lookbook-card__gradient" aria-hidden="true" />

                {frame.tag && (
                  <span className="lookbook-card__tag">{frame.tag}</span>
                )}

                {frame.caption && (
                  <figcaption className="lookbook-card__caption">
                    {frame.caption}
                  </figcaption>
                )}
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}