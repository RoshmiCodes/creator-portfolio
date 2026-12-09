// src/components/common/MagneticButton.jsx
import { useRef } from 'react';
import gsap from 'gsap';
import './MagneticButton.css';

export default function MagneticButton({
  children,
  variant = 'primary',
  strength = 0.35,
  href,
  onClick,
  type = 'button',
  className = '',
  ...props
}) {
  const btnRef = useRef(null);
  const textRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const relX = e.clientX - rect.left - rect.width / 2;
    const relY = e.clientY - rect.top - rect.height / 2;

    gsap.to(btn, {
      x: relX * strength,
      y: relY * strength,
      duration: 0.35,
      ease: 'power3.out',
    });

    if (textRef.current) {
      gsap.to(textRef.current, {
        x: relX * (strength * 0.45),
        y: relY * (strength * 0.45),
        duration: 0.35,
        ease: 'power3.out',
      });
    }
  };

  const handleMouseLeave = () => {
    gsap.to([btnRef.current, textRef.current], {
      x: 0,
      y: 0,
      duration: 0.6,
      ease: 'elastic.out(1, 0.4)',
    });
  };

  const Tag = href ? 'a' : 'button';

  return (
    <Tag
      ref={btnRef}
      href={href}
      type={href ? undefined : type}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`mag-btn mag-btn--${variant} ${className}`}
      {...props}
    >
      <span ref={textRef} className="mag-btn__content">
        {children}
      </span>
    </Tag>
  );
}