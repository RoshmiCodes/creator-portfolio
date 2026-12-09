// src/components/public/CollaborationsSection.jsx
import { useLayoutEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award, MessageCircleHeart, Quote, Sparkles } from 'lucide-react';
import './CollaborationsSection.css';

gsap.registerPlugin(ScrollTrigger);

export default function CollaborationsSection({ collaborations = [] }) {
  const sectionRef = useRef(null);

  const { cardItems, bubbleItems } = useMemo(() => {
    const cards = collaborations
      .filter((item) => (item.feedback_type || 'card') === 'card')
      .slice(0, 3);

    const bubbles = collaborations
      .filter((item) => item.feedback_type === 'bubble')
      .slice(0, 5);

    return {
      cardItems: cards,
      bubbleItems: bubbles,
    };
  }, [collaborations]);

  useLayoutEffect(() => {
    if (!cardItems.length && !bubbleItems.length) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        if (cardItems.length) {
          gsap.from('.collab-card', {
            y: 30,
            opacity: 0,
            duration: 0.75,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '.collab-split',
              start: 'top 82%',
              once: true,
            },
          });
        }

        if (bubbleItems.length) {
          gsap.from('.collab-bubbles-stage', {
            y: 26,
            opacity: 0,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '.collab-split',
              start: 'top 82%',
              once: true,
            },
          });
        }
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [cardItems.length, bubbleItems.length]);

  if (!cardItems.length && !bubbleItems.length) return null;

  const hasBothColumns = cardItems.length > 0 && bubbleItems.length > 0;

  return (
    <section id="collaborations" ref={sectionRef} className="collab-section section-spacing">
      <div className="container">
        <div className="collab-header">
          <div className="eyebrow-pill collab-header__eyebrow">
            <Award size={14} />
            <span>Brand Collaborations</span>
          </div>
          <h2 className="section-heading">
            Trusted by <em>fast-growing</em> consumer brands.
          </h2>
          <p className="collab-header__sub">
            Campaign highlights and feedback from founders and growth teams I have partnered with.
          </p>
        </div>

        {/* Desktop: Left = Stacked Cards (Max 3), Right = Floating Bubbles (Max 5)
            Mobile: Top = Floating Bubbles, Bottom = Stacked Cards */}
        <div className={`collab-split ${!hasBothColumns ? 'collab-split--single' : ''}`}>
          {cardItems.length > 0 && (
            <div className="collab-cards-col">
              {cardItems.map((item) => (
                <article key={item.id} className="collab-card">
                  <div>
                    <div className="collab-card__top">
                      {item.highlight_metric && (
                        <span className="collab-card__metric">
                          <Sparkles size={12} /> {item.highlight_metric}
                        </span>
                      )}
                      {item.campaign_type && (
                        <span className="collab-card__campaign">{item.campaign_type}</span>
                      )}
                    </div>

                    {item.testimonial_quote && (
                      <div className="collab-card__quote-wrap" style={{ marginTop: '1.25rem' }}>
                        <Quote size={22} className="collab-card__quote-icon" aria-hidden="true" />
                        <p className="collab-card__quote">“{item.testimonial_quote}”</p>
                      </div>
                    )}
                  </div>

                  <div className="collab-card__footer">
                    <div>
                      <div className="collab-card__brand">{item.brand_name}</div>
                      {item.client_role && (
                        <div className="collab-card__role">{item.client_role}</div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {bubbleItems.length > 0 && (
            <div className="collab-bubbles-col">
              <div
                className="collab-bubbles-stage"
                aria-label="Floating brand reactions and comments"
              >
                <span className="collab-bubbles-orb collab-bubbles-orb--1" aria-hidden="true" />
                <span className="collab-bubbles-orb collab-bubbles-orb--2" aria-hidden="true" />

                <div className="collab-bubbles-badge">
                  <MessageCircleHeart size={13} />
                  <span>Brand Love Notes</span>
                </div>

                <div className="collab-bubbles-field">
                  {bubbleItems.map((bubble, idx) => (
                    <div
                      key={bubble.id || `bubble-${idx}`}
                      className={`collab-bubble collab-bubble--slot-${idx % 5}`}
                    >
                      <p className="collab-bubble__quote">“{bubble.testimonial_quote}”</p>
                      <span className="collab-bubble__brand">{bubble.brand_name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}