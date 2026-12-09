// src/components/public/Footer.jsx
import { ArrowUpRight } from 'lucide-react';
import signatureImg from './sign.png';
import './Footer.css';

export default function Footer({ profile }) {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <span className="footer-brand__name">
              {profile?.display_name || 'Creator Name'}
            </span>
            <span className="footer-brand__handle">
              {profile?.handle || '@creatorhandle'} &bull; UGC Creator
            </span>
          </div>

          <nav className="footer-nav" aria-label="Footer Navigation">
            <a href="#top" className="footer-nav__link">Top</a>
            <a href="#reels" className="footer-nav__link">Reels</a>
            <a href="#about" className="footer-nav__link">About</a>
            <a href="#collaborations" className="footer-nav__link">Brands</a>
            <a href="#services" className="footer-nav__link">Packages</a>
            <a href="#contact" className="footer-nav__link">Contact</a>
          </nav>

          <div className="footer-socials">
            {profile?.instagram_url && (
              <a
                href={profile.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-link"
              >
                Instagram <ArrowUpRight size={13} />
              </a>
            )}
            {profile?.youtube_url && (
              <a
                href={profile.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-link"
              >
                YouTube <ArrowUpRight size={13} />
              </a>
            )}
            {profile?.tiktok_url && (
              <a
                href={profile.tiktok_url}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-link"
              >
                TikTok <ArrowUpRight size={13} />
              </a>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <span className="footer-bottom__tagline">
            Crafted for organic &amp; paid brand storytelling.
          </span>

          <span className="footer-bottom__copy">
            &copy; {year} {profile?.display_name || 'Creator Portfolio'}. All rights reserved.
          </span>

          <div className="footer-signature-wrap" title="Designed & built by Roshmi">
            <img
              src={signatureImg}
              alt="Roshmi signature"
              className="footer-signature"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}