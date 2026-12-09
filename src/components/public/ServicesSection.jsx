// src/components/public/ServicesSection.jsx
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, Layers } from 'lucide-react';
import MagneticButton from '../common/MagneticButton';
import './ServicesSection.css';

gsap.registerPlugin(ScrollTrigger);

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Brief & Hook Angles',
    desc: 'We align on your target audience, brand needs, core product benefits and 2–3 high-retention opening hooks.',
  },
  {
    num: '02',
    title: 'Concept Shoot & Audio',
    desc: 'Filmed in 4K vertical with natural aesthetics, crisp voiceover, and tactile product close-ups.',
  },
  {
    num: '03',
    title: 'Edit & Final Delivery',
    desc: 'Delivered via organized Google Drive folder with captions, clean cuts, and ready-to-run variants.',
  },
];

export default function ServicesSection({ services = [], onSelectPackage }) {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.service-card', {
          y: 32,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.services-grid',
            start: 'top 82%',
            once: true,
          },
        });

        gsap.from('.process-step', {
          y: 20,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.process-strip',
            start: 'top 86%',
            once: true,
          },
        });
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [services.length]);

  const handleBookClick = (serviceTitle) => {
    onSelectPackage?.(serviceTitle);
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="services" ref={sectionRef} className="services-section section-spacing">
      <div className="container">
        <div className="services-header">
          <div className="eyebrow-pill services-header__eyebrow">
            <Layers size={14} />
            <span>UGC Packages &amp; Deliverables</span>
          </div>
          <h2 className="section-heading">
            Flexible bundles built for <em>organic &amp; paid</em> growth.
          </h2>
          <p className="services-header__sub">
            Custom concepts, usage rights, and raw footage add-ons available upon request.
          </p>
        </div>

        {/* Service Cards */}
        <div className="services-grid">
          {services.map((service, index) => {
            const deliverables = Array.isArray(service.deliverables) ? service.deliverables : [];
            const isHighlighted = Boolean(service.badge) || index === 1;

            return (
              <article
                key={service.id}
                className={`service-card ${isHighlighted ? 'service-card--highlighted' : ''}`}
              >
                <div>
                  {service.badge && (
                    <span className="service-card__badge">{service.badge}</span>
                  )}
                  <h3 className="service-card__title">{service.title}</h3>
                  {service.subtitle && (
                    <p className="service-card__subtitle">{service.subtitle}</p>
                  )}

                  <ul className="service-card__list">
                    {deliverables.map((item, idx) => (
                      <li key={`${service.id}-del-${idx}`} className="service-card__item">
                        <span className="service-card__check" aria-hidden="true">
                          <Check size={12} strokeWidth={3} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <MagneticButton
                  variant={isHighlighted ? 'primary' : 'glass'}
                  className="service-card__cta"
                  onClick={() => handleBookClick(service.title)}
                >
                  Inquire About Package <ArrowUpRight size={16} />
                </MagneticButton>
              </article>
            );
          })}
        </div>

        {/* 3-Step Creative Workflow */}
        <div className="process-strip">
          <div className="process-strip__label">How We Work Together</div>
          <div className="process-steps">
            {PROCESS_STEPS.map((step) => (
              <div key={step.num} className="process-step">
                <span className="process-step__num">{step.num}</span>
                <h4 className="process-step__title">{step.title}</h4>
                <p className="process-step__desc">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}