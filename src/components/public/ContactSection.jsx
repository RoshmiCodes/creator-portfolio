// src/components/public/ContactSection.jsx
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  Send,
} from 'lucide-react';
import MagneticButton from '../common/MagneticButton';
import './ContactSection.css';

gsap.registerPlugin(ScrollTrigger);

const COLLAB_OPTIONS = [
  'Single Hero UGC Video',
  'Monthly Retainer Partner',
  'Gifted / Seeding Collab',
  'Custom Campaign / Whitelisting',
];

export default function ContactSection({ profile, selectedPackage }) {
  const sectionRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    brand_company: '',
    email: '',
    collaboration_type: COLLAB_OPTIONS[0],
    message: '',
    website: '', // honeypot
  });

  const [status, setStatus] = useState({
    submitting: false,
    success: '',
    error: '',
  });

  useEffect(() => {
    if (!selectedPackage) return;
    setFormData((prev) => ({
      ...prev,
      collaboration_type: COLLAB_OPTIONS.includes(selectedPackage)
        ? selectedPackage
        : 'Custom Campaign / Whitelisting',
      message: prev.message
        ? prev.message
        : `Hi ${profile?.display_name || 'there'}, we’d love to inquire about your "${selectedPackage}" package.`,
    }));
  }, [selectedPackage, profile?.display_name]);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.contact-reveal', {
          y: 26,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        });
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const contactEmail = profile?.contact_email || 'hello@creatorportfolio.com';

  const avatarUrl =
    profile?.hero_thumbnail_url || profile?.editorial_photos?.about_main_url;

  const initials = (profile?.display_name || 'UGC')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback if clipboard API is restricted
      window.location.href = `mailto:${contactEmail}`;
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ submitting: true, success: '', error: '' });

    try {
      const response = await fetch('/.netlify/functions/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const rawText = await response.text();
      let result = {};
      try {
        result = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error('Server returned an unexpected response. Please try again.');
      }

      if (!response.ok) {
        throw new Error(result.error || 'Something went wrong. Please try again.');
      }

      setStatus({
        submitting: false,
        success: result.message || 'Thank you! Your campaign brief has been sent.',
        error: '',
      });

      setFormData({
        name: '',
        brand_company: '',
        email: '',
        collaboration_type: COLLAB_OPTIONS[0],
        message: '',
        website: '',
      });
    } catch (err) {
      setStatus({
        submitting: false,
        success: '',
        error: err.message || 'Unable to send message right now.',
      });
    }
  };

  return (
    <section id="contact" ref={sectionRef} className="contact-section section-spacing">
      <div className="container">
        <div className="contact-grid">
          {/* Left Direct Info */}
          <div className="contact-info contact-reveal">
            <div className="eyebrow-pill contact-info__eyebrow">
              <Mail size={14} />
              <span>Start a Collaboration</span>
            </div>

            <h2 className="section-heading contact-info__heading">
              Let’s create your next <em>top-performing</em> reel.
            </h2>

            <p className="contact-info__sub">
              Share your product details, timeline, and goals. You will receive custom concept ideas and rate card details within 24 hours.
            </p>

            <div className="contact-email-card" data-cursor="COPY EMAIL">
              <div className="contact-email-card__identity">
                <div className="contact-avatar">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={profile?.display_name || 'Creator avatar'}
                      className="contact-avatar__img"
                      loading="lazy"
                    />
                  ) : (
                    <span className="contact-avatar__fallback">{initials}</span>
                  )}
                  <span
                    className="contact-avatar__status"
                    title="Available for brand inquiries"
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <span className="contact-email-card__label">Direct Brand Inbox</span>
                  <span className="contact-email-card__value">{contactEmail}</span>
                </div>
              </div>

              <button
                type="button"
                className="contact-copy-btn"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
              >
                {copied ? (
                  <>
                    <Check size={15} /> Copied
                  </>
                ) : (
                  <>
                    <Copy size={15} /> Copy Email
                  </>
                )}
              </button>
            </div>

            <div className="contact-perks">
              <div className="contact-perk">
                <span className="contact-perk__dot" aria-hidden="true" />
                <span>Average response time under 24 hours</span>
              </div>
              <div className="contact-perk">
                <span className="contact-perk__dot" aria-hidden="true" />
                <span>Custom hook scripting included with every package</span>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="contact-form-card contact-reveal">
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              {/* Honeypot field */}
              <div className="hp-field" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData.website}
                  onChange={handleChange}
                />
              </div>

              <div className="contact-form__row">
                <div className="form-field">
                  <label htmlFor="enquiry-name" className="form-field__label">
                    Your Name *
                  </label>
                  <input
                    id="enquiry-name"
                    name="name"
                    type="text"
                    required
                    placeholder="Maya Kapoor"
                    className="form-field__input"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="enquiry-brand" className="form-field__label">
                    Brand / Agency
                  </label>
                  <input
                    id="enquiry-brand"
                    name="brand_company"
                    type="text"
                    placeholder="Velour Botanics"
                    className="form-field__input"
                    value={formData.brand_company}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="contact-form__row">
                <div className="form-field">
                  <label htmlFor="enquiry-email" className="form-field__label">
                    Work Email *
                  </label>
                  <input
                    id="enquiry-email"
                    name="email"
                    type="email"
                    required
                    placeholder="maya@brand.com"
                    className="form-field__input"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="enquiry-type" className="form-field__label">
                    Collaboration Type *
                  </label>
                  <select
                    id="enquiry-type"
                    name="collaboration_type"
                    className="form-field__select"
                    value={formData.collaboration_type}
                    onChange={handleChange}
                  >
                    {COLLAB_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="enquiry-message" className="form-field__label">
                  Campaign Brief &amp; Timeline *
                </label>
                <textarea
                  id="enquiry-message"
                  name="message"
                  required
                  placeholder="Tell me about your product, target deliverables, and launch timeline..."
                  className="form-field__textarea"
                  value={formData.message}
                  onChange={handleChange}
                />
              </div>

              {status.error && (
                <div className="contact-feedback contact-feedback--error" role="alert">
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{status.error}</span>
                </div>
              )}

              {status.success && (
                <div className="contact-feedback contact-feedback--success" role="status">
                  <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{status.success}</span>
                </div>
              )}

              <MagneticButton
                type="submit"
                variant="primary"
                className="contact-submit-btn"
                disabled={status.submitting}
              >
                {status.submitting ? 'Sending Brief...' : 'Send Collaboration Brief'}
                <Send size={16} />
              </MagneticButton>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}