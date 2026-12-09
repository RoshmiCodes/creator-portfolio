// src/components/public/ReelsGallery.jsx
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, Film } from 'lucide-react';
import ReelCard from './ReelCard';
import './ReelsGallery.css';

gsap.registerPlugin(ScrollTrigger);

const REEL_CATEGORIES = ['All', 'Beauty', 'Skincare', 'Fashion'];

export default function ReelsGallery({ reels = [], onSelectReel }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const dragState = useRef({ isDown: false, startX: 0, scrollLeft: 0, moved: false });

  const [activeCategory, setActiveCategory] = useState('All');
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const filteredReels = useMemo(() => {
    if (activeCategory === 'All') return reels;
    const target = activeCategory.toLowerCase();
    return reels.filter(
      (r) => (r.category || '').trim().toLowerCase() === target
    );
  }, [reels, activeCategory]);

  const updateScrollMetrics = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const { scrollLeft, scrollWidth, clientWidth } = track;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);

    const firstSlide = track.querySelector('.reels-slide');
    if (firstSlide) {
      const slideWidth = firstSlide.offsetWidth + 14;
      const idx = Math.round(scrollLeft / slideWidth);
      setActiveIndex(Math.min(Math.max(idx, 0), Math.max(filteredReels.length - 1, 0)));
    }
  }, [filteredReels.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    updateScrollMetrics();
    const observer = new ResizeObserver(updateScrollMetrics);
    observer.observe(track);

    return () => observer.disconnect();
  }, [updateScrollMetrics, filteredReels]);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.reels-reveal', {
          y: 26,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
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

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  const scrollByCard = (direction) => {
    const track = trackRef.current;
    if (!track) return;

    const firstSlide = track.querySelector('.reels-slide');
    const step = firstSlide ? firstSlide.offsetWidth + 22 : track.clientWidth * 0.75;

    track.scrollBy({
      left: direction * step,
      behavior: 'smooth',
    });
  };

  const scrollToSlide = (index) => {
    const track = trackRef.current;
    if (!track) return;
    const slides = track.querySelectorAll('.reels-slide');
    const target = slides[index];
    if (target) {
      track.scrollTo({
        left: target.offsetLeft - track.offsetLeft,
        behavior: 'smooth',
      });
    }
  };

  const handleMouseDown = (e) => {
    if (window.innerWidth <= 768 || !trackRef.current) return;
    dragState.current = {
      isDown: true,
      startX: e.pageX - trackRef.current.offsetLeft,
      scrollLeft: trackRef.current.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e) => {
    if (!dragState.current.isDown || !trackRef.current) return;
    const x = e.pageX - trackRef.current.offsetLeft;
    const delta = x - dragState.current.startX;

    if (Math.abs(delta) > 8) {
      dragState.current.moved = true;
      setIsDragging(true);
      e.preventDefault();
      trackRef.current.scrollLeft = dragState.current.scrollLeft - delta * 1.15;
    }
  };

  const stopDragging = () => {
    dragState.current.isDown = false;
    if (isDragging) {
      setTimeout(() => setIsDragging(false), 40);
    }
  };

  const handleClickCapture = (e) => {
    if (dragState.current.moved) {
      e.stopPropagation();
      e.preventDefault();
      dragState.current.moved = false;
    }
  };

  return (
    <section id="reels" ref={sectionRef} className="reels-section section-spacing">
      <div className="container">
        <div className="reels-header reels-reveal">
          <div>
            <div className="eyebrow-pill reels-header__eyebrow">
              <Film size={14} />
              <span>Selected Works</span>
            </div>
            <h2 className="section-heading">
              Reels crafted to <em>hook</em> &amp; convert.
            </h2>
          </div>

          <div className="reels-filters" role="tablist" aria-label="Filter reels by category">
            {REEL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`reels-filter-btn ${activeCategory === cat ? 'is-active' : ''}`}
                onClick={() => handleCategoryChange(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Horizontal Carousel */}
        <div className="reels-carousel reels-reveal">
          <button
            type="button"
            className="reels-arrow reels-arrow--prev"
            onClick={() => scrollByCard(-1)}
            disabled={!canScrollLeft}
            aria-label="Scroll reels left"
          >
            <ChevronLeft size={16} strokeWidth={2.25} />
          </button>

          <div
            ref={trackRef}
            className={`reels-track ${isDragging ? 'is-dragging' : ''}`}
            onScroll={updateScrollMetrics}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={stopDragging}
            onMouseLeave={stopDragging}
            onClickCapture={handleClickCapture}
          >
            {filteredReels.length > 0 ? (
              filteredReels.map((reel, idx) => (
                <div key={reel.id || `reel-${idx}`} className="reels-slide">
                  <ReelCard
                    reel={reel}
                    onSelectReel={onSelectReel}
                    onSelect={onSelectReel}
                  />
                </div>
              ))
            ) : (
              <p className="reels-header__sub" style={{ padding: '1.5rem 0.25rem' }}>
                New {activeCategory.toLowerCase()} showcases coming soon.
              </p>
            )}
          </div>

          <button
            type="button"
            className="reels-arrow reels-arrow--next"
            onClick={() => scrollByCard(1)}
            disabled={!canScrollRight}
            aria-label="Scroll reels right"
          >
            <ChevronRight size={16} strokeWidth={2.25} />
          </button>

          {/* Subtle Mobile Swipe Dots */}
          {filteredReels.length > 1 && (
            <div className="reels-dots" aria-hidden="true">
              {filteredReels.map((reel, idx) => (
                <button
                  key={`dot-${reel.id || idx}`}
                  type="button"
                  tabIndex={-1}
                  className={`reels-dot ${activeIndex === idx ? 'is-active' : ''}`}
                  onClick={() => scrollToSlide(idx)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}