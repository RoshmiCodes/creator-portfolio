// src/components/public/HeroSection.jsx
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import MagneticButton from '../common/MagneticButton';
import './HeroSection.css';

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_PILLARS = [
  'Scroll-Stopping Hooks',
  'Aesthetic Unboxings',
  'Skincare & Beauty Storytelling',
  'Direct-Response Paid Ads',
  'ASMR Product Demos',
  'Authentic Voiceovers',
];

export default function HeroSection({ profile }) {
  const sectionRef = useRef(null);
  const cardRef = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // 1. Silk clip-path portrait unveil + scale settle
        gsap.fromTo(
          '.hero-portrait-mask',
          { clipPath: 'inset(100% 0% 0% 0% round 24px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 24px)',
            duration: 1.15,
            delay: 0.15,
            ease: 'expo.out',
            clearProps: 'clipPath',
          }
        );

        gsap.from('.hero-portrait-img', {
          scale: 1.16,
          duration: 1.35,
          delay: 0.15,
          ease: 'expo.out',
        });

        gsap.from('.hero-portrait-orbit', {
          opacity: 0,
          scale: 0.94,
          duration: 1,
          delay: 0.25,
          ease: 'power3.out',
        });

        // 2. Floating glass pills entrance + gentle ambient breath
        gsap.from('.hero-floating-pill', {
          y: 18,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          delay: 0.45,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        gsap.to('.hero-floating-pill--bottom', {
          y: -6,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });

        // 3. Staggered editorial copy entrance
        gsap.from('.hero-animate', {
          y: 26,
          opacity: 0,
          duration: 0.85,
          stagger: 0.1,
          delay: 0.2,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }, sectionRef);

      return () => ctx.revert();
    });

    // Desktop-only subtle scroll parallax on portrait
    mm.add('(min-width: 921px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.to('.hero-portrait-card', {
          yPercent: -6,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  // Subtle pointer tilt on desktop
  const handlePointerMove = (e) => {
    if (!window.matchMedia('(pointer: fine)').matches || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(cardRef.current, {
      rotateY: normX * 7,
      rotateX: -normY * 7,
      duration: 0.45,
      ease: 'power2.out',
    });
  };

  const handlePointerLeave = () => {
    if (!cardRef.current) return;
    gsap.to(cardRef.current, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.65,
      ease: 'elastic.out(1, 0.5)',
    });
  };

  const initials = (profile?.display_name || 'UGC')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <section id="top" ref={sectionRef} className="hero-section">
      <div className="hero-glow hero-glow--rose" aria-hidden="true" />
      <div className="hero-glow hero-glow--champagne" aria-hidden="true" />

      <div className="container">
        <div className="hero-grid">
          {/* Left Animated Creator Portrait */}
          <div
            className="hero-portrait-stage"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            <div className="hero-portrait-orbit" aria-hidden="true" />

            <div className="hero-floating-pill hero-floating-pill--top">
              <span className="hero-floating-pill__dot" aria-hidden="true" />
              <span>Available for Campaigns</span>
            </div>

            <div ref={cardRef} className="hero-portrait-card">
              <div className="hero-portrait-mask">
                {profile?.hero_thumbnail_url ? (
                  <img
                    src={profile.hero_thumbnail_url}
                    alt={`${profile.display_name} portrait`}
                    className="hero-portrait-img"
                    loading="eager"
                    fetchPriority="high"
                  />
                ) : (
                  <div className="hero-portrait-placeholder">
                    <span className="hero-portrait-placeholder__monogram">{initials}</span>
                    <span className="hero-portrait-placeholder__hint">
                      Creator Portrait
                    </span>
                  </div>
                )}
                <div className="hero-portrait-sheen" aria-hidden="true" />
              </div>
            </div>

            <div className="hero-floating-pill hero-floating-pill--bottom">
              <span className="hero-floating-pill__eyebrow">Turnaround</span>
              <span className="hero-floating-pill__value">48–72 Hrs Delivery</span>
            </div>
          </div>

          {/* Right Editorial Copy with Faded Background Logo Watermark */}
          <div className="hero-copy hero-copy-watermark-host">
            <div className="hero-logo-watermark" aria-hidden="true">
              <img src="/logo.png" alt="" />
            </div>

            <div className="eyebrow-pill hero-copy__handle hero-animate">
              <Sparkles size={14} />
              <span>{profile?.handle || '@creatorhandle'} &bull; UGC Creator</span>
            </div>

            <h1 className="hero-copy__title hero-animate">
              Content that feels <em>effortless</em>, built to convert.
            </h1>

            <p className="hero-copy__subtitle hero-animate">
              {profile?.tagline ||
                'High-converting UGC crafted with editorial polish.'}
            </p>

            <div className="hero-copy__actions hero-animate">
              <MagneticButton href="#reels" variant="primary">
                Watch Reels <ArrowUpRight size={17} />
              </MagneticButton>
              <MagneticButton href="#contact" variant="glass">
                Request Media Kit &amp; Rates
              </MagneticButton>
            </div>

            <div className="hero-socials hero-animate">
              {profile?.instagram_url && (
                <a
                  href={profile.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-social-pill"
                >
                  Instagram <ArrowUpRight size={13} />
                </a>
              )}
              {profile?.youtube_url && (
                <a
                  href={profile.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-social-pill"
                >
                  YouTube <ArrowUpRight size={13} />
                </a>
              )}
              {profile?.tiktok_url && (
                <a
                  href={profile.tiktok_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-social-pill"
                >
                  TikTok <ArrowUpRight size={13} />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic Stats Bar from Supabase */}
        <div className="hero-stats-wrap hero-animate">
          <div className="hero-stats">
            {(profile?.stats || []).map((stat, idx) => (
              <div key={`${stat.label}-${idx}`} className="hero-stat-item">
                <span className="hero-stat-item__value">{stat.value}</span>
                <span className="hero-stat-item__label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Infinite Dual-Track GPU Marquee */}
      <div className="niche-marquee" aria-hidden="true">
        {[0, 1].map((trackIdx) => (
          <div key={trackIdx} className="niche-marquee__track">
            {MARQUEE_PILLARS.map((pillar) => (
              <span key={`${trackIdx}-${pillar}`} className="niche-marquee__item">
                <span>{pillar}</span>
                <span className="niche-marquee__star">&#10022;</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}