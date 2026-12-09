// src/hooks/usePortfolioData.js
import { useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';

const DEFAULT_EDITORIAL_PHOTOS = {
  about_main_url: '',
  about_inset_url: '',
  lookbook: [
    { url: '', tag: '01 • On Set', caption: 'Natural Window-Lit Storytelling' },
    { url: '', tag: '02 • Product Aesthetic', caption: 'Tactile Macro Framing' },
    { url: '', tag: '03 • Behind the Lens', caption: 'Authentic Daily Rituals' },
  ],
};

const FALLBACK_PROFILE = {
  id: 1,
  display_name: 'Shrijita Maitra',
  handle: '@shrijita_maitra_',
  tagline: 'Scroll-stopping UGC crafted with editorial warmth & high-converting hooks.',
  bio: 'I partner with beauty, skincare, wellness, and lifestyle brands to produce organic vertical storytelling that feels like a trusted recommendation—not an ad.',
  hero_reel_url: 'https://www.instagram.com/shrijita_maitra_',
  hero_thumbnail_url: null,
  editorial_photos: DEFAULT_EDITORIAL_PHOTOS,
  contact_email: 'shrijitamaitra1476@gmail.com',
  instagram_url: 'https://www.instagram.com/shrijita_maitra_',
  youtube_url: 'https://www.youtube.com/',
  tiktok_url: '',
  stats: [
    { label: 'Total Organic Views', value: '2.4M+' },
    { label: 'Brands Partnered', value: '35+' },
    { label: 'Avg. 3-Sec Hook Rate', value: '48%' },
  ],
};

const FALLBACK_REELS = [
  {
    id: 'demo-1',
    platform: 'instagram',
    video_url: 'https://www.instagram.com/',
    thumbnail_url: null,
    preview_clip_url: null,
    title: 'Dewy Glass Skin Morning Routine',
    description: '3-second tactile texture hook + natural window-lit application.',
    category: 'Beauty',
    is_featured: true,
    status: 'published',
  },
  {
    id: 'demo-2',
    platform: 'instagram',
    video_url: 'https://www.instagram.com/',
    thumbnail_url: null,
    preview_clip_url: null,
    title: 'Aesthetic Desk & Matcha Reset',
    description: 'ASMR unboxing with voiceover storytelling for daily wellness.',
    category: 'Skincare',
    is_featured: true,
    status: 'published',
  },
  {
    id: 'demo-3',
    platform: 'youtube',
    video_url: 'https://www.youtube.com/',
    thumbnail_url: null,
    preview_clip_url: null,
    title: '3 Reasons Your Lip Oil Doesn’t Last',
    description: 'Problem-solution paid ad creative with split-screen wear test.',
    category: 'Fashion',
    is_featured: true,
    status: 'published',
  },
];

const FALLBACK_COLLABORATIONS = [
  {
    id: 'collab-1',
    feedback_type: 'card',
    brand_name: 'Purple Jewels',
    campaign_type: 'Paid Ad Hooks + Organic Reel',
    highlight_metric: '2K+ views',
    testimonial_quote:
      'You have made such a beautiful post, and we truly appreciate the time, effort, and love you put into it.',
    client_role: 'Team Purple Jewels',
    is_featured: true,
  },
  {
    id: 'bubble-1',
    feedback_type: 'bubble',
    brand_name: 'Elle 18 India',
    testimonial_quote: 'Love love! The shade swatch looks so crisp ✨',
    is_featured: true,
  },
  {
    id: 'bubble-2',
    feedback_type: 'bubble',
    brand_name: 'Solace Matcha',
    testimonial_quote: 'Great work — zero reshoots needed!',
    is_featured: true,
  },
  {
    id: 'bubble-3',
    feedback_type: 'bubble',
    brand_name: 'Velour Botanics',
    testimonial_quote: 'Obsessed with the lighting and framing.',
    is_featured: true,
  },
];

const FALLBACK_SERVICES = [
  {
    id: 'srv-1',
    title: 'Single Hero UGC Video',
    subtitle: 'Ideal for testing a fresh creative angle or product launch.',
    badge: 'Most Popular',
    deliverables: [
      '1x 30–45s Vertical Video (9:16)',
      '2x Alternate 3-Second Opening Hooks',
      'Captions, Sound Design & Color Grade',
      '30-Day Paid Usage Rights Included',
    ],
  },
  {
    id: 'srv-3',
    title: 'Monthly Retainer Partner',
    subtitle: 'Consistent organic + ad-ready content every single week.',
    badge: 'Limited Spots',
    deliverables: [
      '8x Edited Vertical Reels / Month',
      'Full Raw B-Roll Footage Vault',
      'Monthly Creative Strategy Sync',
      'Priority Delivery & Whitelisting Option',
    ],
  },
];

export function usePortfolioData() {
  const hasSupabase = Boolean(supabase);

  const [data, setData] = useState({
    profile: FALLBACK_PROFILE,
    reels: hasSupabase ? [] : FALLBACK_REELS,
    collaborations: hasSupabase ? [] : FALLBACK_COLLABORATIONS,
    services: hasSupabase ? [] : FALLBACK_SERVICES,
    loading: hasSupabase,
  });

  useEffect(() => {
    let isMounted = true;

    async function fetchAll() {
      if (!supabase) {
        if (isMounted) {
          setData((prev) => ({ ...prev, loading: false }));
        }
        return;
      }

      try {
        const [profileRes, reelsRes, collabsRes, servicesRes] = await Promise.all([
          supabase.from('creator_profile').select('*').eq('id', 1).maybeSingle(),
          supabase
            .from('reels')
            .select('*')
            .eq('status', 'published')
            .order('sort_order', { ascending: true })
            .order('created_at', { ascending: false }),
          supabase
            .from('collaborations')
            .select('*')
            .order('sort_order', { ascending: true })
            .order('created_at', { ascending: false }),
          supabase
            .from('services')
            .select('*')
            .order('sort_order', { ascending: true })
            .order('created_at', { ascending: true }),
        ]);

        if (reelsRes.error) console.error('Reels fetch error:', reelsRes.error);
        if (collabsRes.error) console.error('Collaborations fetch error:', collabsRes.error);

        if (!isMounted) return;

        setData({
          profile: profileRes.data
            ? {
                ...FALLBACK_PROFILE,
                ...profileRes.data,
                stats:
                  Array.isArray(profileRes.data.stats) && profileRes.data.stats.length
                    ? profileRes.data.stats.slice(0, 4)
                    : FALLBACK_PROFILE.stats,
                editorial_photos: {
                  ...DEFAULT_EDITORIAL_PHOTOS,
                  ...(profileRes.data.editorial_photos || {}),
                  lookbook:
                    Array.isArray(profileRes.data.editorial_photos?.lookbook) &&
                    profileRes.data.editorial_photos.lookbook.length
                      ? profileRes.data.editorial_photos.lookbook
                      : DEFAULT_EDITORIAL_PHOTOS.lookbook,
                },
              }
            : FALLBACK_PROFILE,
          reels: reelsRes.data || [],
          collaborations: collabsRes.data?.length ? collabsRes.data : FALLBACK_COLLABORATIONS,
          services: servicesRes.data?.length ? servicesRes.data : FALLBACK_SERVICES,
          loading: false,
        });
      } catch (err) {
        console.error('Portfolio fetch error:', err);
        if (isMounted) {
          setData({
            profile: FALLBACK_PROFILE,
            reels: [],
            collaborations: FALLBACK_COLLABORATIONS,
            services: FALLBACK_SERVICES,
            loading: false,
          });
        }
      }
    }

    fetchAll();
    return () => {
      isMounted = false;
    };
  }, []);

  return data;
}