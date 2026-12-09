// src/components/public/AboutSection.jsx
import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Camera, HeartHandshake, Sparkles, TrendingUp } from 'lucide-react';
import './AboutSection.css';

gsap.registerPlugin(ScrollTrigger);

const CREATIVE_PILLARS = [
  {
    icon: TrendingUp,
    title: 'Hook-First Retention',
    desc: 'Visual pattern interrupts and curiosity-driven openers engineered for the first 3 seconds.',
  },
  {
    icon: Camera,
    title: '4K Natural & Studio Lighting',
    desc: 'Crisp macro product textures, clean audio voiceovers, and color-graded vertical framing.',
  },
  {
    icon: HeartHandshake,
    title: 'Native, Trust-First Delivery',
    desc: 'Storytelling that blends seamlessly into organic feeds while driving measurable clicks.',
  },
];

const LEFT_REST = { rotateZ: -7, rotateX: 0, rotateY: 0, x: 0, y: 0, scale: 1 };
const RIGHT_REST = { rotateZ: 6, rotateX: 0, rotateY: 0, x: 0, y: 0, scale: 1 };

export default function AboutSection({ profile }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const leftCardRef = useRef(null);
  const rightCardRef = useRef(null);

  const [activeCard, setActiveCard] = useState('right');

  const collabPhotoLeft = profile?.editorial_photos?.about_main_url;
  const collabPhotoRight = profile?.editorial_photos?.about_inset_url;

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // Set resting tilted angles immediately
        gsap.set(leftCardRef.current, LEFT_REST);
        gsap.set(rightCardRef.current, RIGHT_REST);

        // Silk curtain unveil on both tilted frames
        gsap.fromTo(
          '.about-fan-card__mask',
          { clipPath: 'inset(100% 0% 0% 0% round 19px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 19px)',
            duration: 1.05,
            stagger: 0.16,
            ease: 'expo.out',
            clearProps: 'clipPath',
            scrollTrigger: {
              trigger: '.about-fan-stage',
              start: 'top 80%',
              once: true,
            },
          }
        );

        // Fanned entrance bounce
        gsap.from(leftCardRef.current, {
          x: 28,
          y: 26,
          rotateZ: 0,
          opacity: 0,
          duration: 0.95,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.about-fan-stage',
            start: 'top 80%',
            once: true,
          },
        });

        gsap.from(rightCardRef.current, {
          x: -28,
          y: 34,
          rotateZ: 0,
          opacity: 0,
          duration: 0.95,
          delay: 0.14,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.about-fan-stage',
            start: 'top 80%',
            once: true,
          },
        });

        gsap.from('.about-reveal', {
          y: 26,
          opacity: 0,
          duration: 0.8,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        });
      }, sectionRef);

      return () => ctx.revert();
    });

    // Reduced-motion fallback still keeps the tasteful opposing tilts
    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(leftCardRef.current, LEFT_REST);
      gsap.set(rightCardRef.current, RIGHT_REST);
    });

    return () => mm.revert();
  }, []);

  // Interactive 3D tilt + magnetic fan response on cursor move
  const handleStagePointerMove = (e) => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (!stageRef.current || !leftCardRef.current || !rightCardRef.current) return;

    const rect = stageRef.current.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const normY = (e.clientY - rect.top) / rect.height - 0.5;

    const isLeftFocused = activeCard === 'left';

    gsap.to(leftCardRef.current, {
      x: normX * (isLeftFocused ? 22 : 12) + (isLeftFocused ? -14 : -4),
      y: normY * (isLeftFocused ? 18 : 10) + (isLeftFocused ? -8 : 0),
      rotateY: normX * 14,
      rotateX: -normY * 14,
      rotateZ: (isLeftFocused ? -10 : -8.5) + normX * 3.5,
      scale: isLeftFocused ? 1.03 : 0.99,
      duration: 0.42,
      ease: 'power2.out',
      overwrite: 'auto',
    });

    gsap.to(rightCardRef.current, {
      x: normX * (!isLeftFocused ? 22 : 12) + (!isLeftFocused ? 14 : 6),
      y: normY * (!isLeftFocused ? 18 : 10) + (!isLeftFocused ? -8 : 0),
      rotateY: normX * 14,
      rotateX: -normY * 14,
      rotateZ: (!isLeftFocused ? 9.5 : 8) + normX * 3.5,
      scale: !isLeftFocused ? 1.03 : 0.99,
      duration: 0.42,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleStagePointerLeave = () => {
    if (!leftCardRef.current || !rightCardRef.current) return;
    setActiveCard('right');

    gsap.to(leftCardRef.current, {
      ...LEFT_REST,
      duration: 0.7,
      ease: 'elastic.out(1, 0.55)',
      overwrite: 'auto',
    });

    gsap.to(rightCardRef.current, {
      ...RIGHT_REST,
      duration: 0.7,
      ease: 'elastic.out(1, 0.55)',
      overwrite: 'auto',
    });
  };

  return (
    <section id="about" ref={sectionRef} className="about-section section-spacing">
      <div className="container">
        <div className="about-grid">
          {/* Left Dual Equal-Sized Tilted Frames */}
          <div
            ref={stageRef}
            className="about-fan-stage"
            onPointerMove={handleStagePointerMove}
            onPointerLeave={handleStagePointerLeave}
          >
            <div className="about-fan-glow" aria-hidden="true" />

            {/* Left-Tilted Frame (Behind) */}
            <div
              ref={leftCardRef}
              className={`about-fan-card about-fan-card--left ${
                activeCard === 'left' ? 'is-active' : ''
              }`}
              onPointerEnter={() => setActiveCard('left')}
              onClick={() => setActiveCard('left')}
            >
              <div className="about-fan-card__mask">
                {collabPhotoLeft ? (
                  <img
                    src={collabPhotoLeft}
                    alt={`${profile?.display_name || 'Creator'} brand collaboration 1`}
                    className="about-fan-card__img"
                    loading="lazy"
                  />
                ) : (
                  <div className="about-fan-card__placeholder">
                    <Camera size={24} />
                    <span className="about-fan-card__placeholder-label">
                      Brand Collab 01
                    </span>
                  </div>
                )}
                <div className="about-fan-card__sheen" aria-hidden="true" />
                <span className="about-fan-card__tag">Your Product</span>
              </div>
            </div>

            {/* Right-Tilted Frame (Front) */}
            <div
              ref={rightCardRef}
              className={`about-fan-card about-fan-card--right ${
                activeCard === 'right' ? 'is-active' : ''
              }`}
              onPointerEnter={() => setActiveCard('right')}
              onClick={() => setActiveCard('right')}
            >
              <div className="about-fan-card__mask about-fan-card__mask--alt">
                {collabPhotoRight ? (
                  <img
                    src={collabPhotoRight}
                    alt={`${profile?.display_name || 'Creator'} brand collaboration 2`}
                    className="about-fan-card__img"
                    loading="lazy"
                  />
                ) : (
                  <div className="about-fan-card__placeholder">
                    <Sparkles size={24} />
                    <span className="about-fan-card__placeholder-label">
                      Brand Collab 02
                    </span>
                  </div>
                )}
                <div className="about-fan-card__sheen" aria-hidden="true" />
                <span className="about-fan-card__tag">My Mission</span>
              </div>
            </div>
          </div>

          {/* Right Editorial Bio + Creative Pillars (Unchanged) */}
          <div className="about-copy">
            <div className="eyebrow-pill about-copy__eyebrow about-reveal">
              <Sparkles size={14} />
              <span>About {profile?.display_name || 'the Creator'}</span>
            </div>

            <h2 className="section-heading about-copy__heading about-reveal">
              Turning everyday rituals into <em>scroll-worthy</em> brand stories.
            </h2>

            <p className="about-copy__bio about-reveal">
              {profile?.bio ||
                'I partner with beauty, skincare, wellness, and lifestyle brands to produce organic vertical storytelling that feels like a trusted recommendation—not an ad.'}
            </p>

            <blockquote className="about-copy__note about-reveal">
              “Great UGC doesn’t interrupt the feed—it earns attention through warmth, honesty, and visual clarity.”
            </blockquote>

            <div className="about-pillars">
              {CREATIVE_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.title} className="about-pillar-item about-reveal">
                    <span className="about-pillar-item__icon" aria-hidden="true">
                      <Icon size={17} />
                    </span>
                    <div>
                      <h3 className="about-pillar-item__title">{pillar.title}</h3>
                      <p className="about-pillar-item__desc">{pillar.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}