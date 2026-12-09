// src/pages/admin/AdminPage.jsx
import { useCallback, useEffect, useState } from 'react';
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Eye,
    EyeOff,
    Lock,
    Mail,
    MessageCircleHeart,
    Pencil,
    Plus,
    Save,
    Sparkles,
    Trash2,
} from 'lucide-react';
import { supabase } from '../../services/supabaseClient';
import AdminLayout from '../../components/admin/AdminLayout';
import ThumbnailUploader from '../../components/admin/ThumbnailUploader';
import ReelEditorModal from '../../components/admin/ReelEditorModal';
import './AdminPage.css';

const MAX_FEEDBACK_CARDS = 3;
const MAX_COMMENT_BUBBLES = 5;
const MAX_HERO_METRICS = 4;

const DEFAULT_EDITORIAL = {
    about_main_url: '',
    about_inset_url: '',
    lookbook: [
        { url: '', tag: '01 • On Set', caption: 'Rosy Hues' },
        { url: '', tag: '02 • Behind the Lens', caption: 'Amidst the Greens' },
        { url: '', tag: '03 • Ethnicity', caption: 'For the aesthetics' },
    ],
};

function SteadyDeleteConfirm({ message, isDeleting, onCancel, onConfirm }) {
    return (
        <div className="admin-confirm-bar" role="alert">
            <div className="admin-confirm-bar__text">
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                <span>{message}</span>
            </div>

            <div className="admin-item-actions">
                <button
                    type="button"
                    className="admin-btn admin-btn--ghost"
                    disabled={isDeleting}
                    onClick={onCancel}
                >
                    Cancel
                </button>
                <button
                    type="button"
                    className="admin-btn admin-btn--danger"
                    disabled={isDeleting}
                    onClick={onConfirm}
                >
                    <Trash2 size={14} />
                    {isDeleting ? 'Deleting...' : 'Confirm & Delete'}
                </button>
            </div>
        </div>
    );
}

export default function AdminPage() {
    const [authState, setAuthState] = useState({
        checking: true,
        session: null,
        role: null,
        error: '',
    });

    const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loggingIn, setLoggingIn] = useState(false);

    const [activeTab, setActiveTab] = useState('profile');
    const [banner, setBanner] = useState({ type: '', text: '' });

    // Portfolio Data State
    const [profile, setProfile] = useState({
        id: 1,
        display_name: '',
        handle: '',
        tagline: '',
        bio: '',
        hero_thumbnail_url: '',
        contact_email: '',
        instagram_url: '',
        youtube_url: '',
        tiktok_url: '',
        stats: [],
        editorial_photos: DEFAULT_EDITORIAL,
    });

    const [reels, setReels] = useState([]);
    const [collaborations, setCollaborations] = useState([]);
    const [services, setServices] = useState([]);
    const [enquiries, setEnquiries] = useState([]);

    // Reel Modal
    const [reelModal, setReelModal] = useState({ open: false, item: null });

    // Collaboration Form ({ feedback_type: 'card' | 'bubble', ... })
    const [collabDraft, setCollabDraft] = useState(null);

    // Service Package Form
    const [serviceDraft, setServiceDraft] = useState(null);

    // Unified Steady Delete Confirmation State
    const [pendingDelete, setPendingDelete] = useState(null);
    const [deletingKey, setDeletingKey] = useState(null);

    const notify = (type, text) => {
        setBanner({ type, text });
        setTimeout(() => setBanner({ type: '', text: '' }), 4000);
    };

    const handleTabChange = (nextTab) => {
        setPendingDelete(null);
        setActiveTab(nextTab);
    };

    // Verify user exists in public.admin_users
    const verifyAdminSession = useCallback(async (session) => {
        if (!supabase || !session?.user) {
            setAuthState({ checking: false, session: null, role: null, error: '' });
            return;
        }

        const { data: adminRow, error } = await supabase
            .from('admin_users')
            .select('role')
            .eq('id', session.user.id)
            .maybeSingle();

        if (error || !adminRow) {
            await supabase.auth.signOut();
            setAuthState({
                checking: false,
                session: null,
                role: null,
                error: 'Access denied. This account is not registered as an authorized admin.',
            });
            return;
        }

        setAuthState({
            checking: false,
            session,
            role: adminRow.role,
            error: '',
        });
    }, []);

    useEffect(() => {
        if (!supabase) {
            setAuthState({
                checking: false,
                session: null,
                role: null,
                error: 'Supabase environment variables are missing.',
            });
            return;
        }

        supabase.auth.getSession().then(({ data }) => {
            verifyAdminSession(data.session);
        });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            verifyAdminSession(session);
        });

        return () => subscription.unsubscribe();
    }, [verifyAdminSession]);

    const loadWorkspaceData = useCallback(async () => {
        if (!supabase || !authState.session) return;

        const [profRes, reelsRes, collabRes, srvRes, enqRes] = await Promise.all([
            supabase.from('creator_profile').select('*').eq('id', 1).maybeSingle(),
            supabase
                .from('reels')
                .select('*')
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
            supabase
                .from('enquiries')
                .select('*')
                .order('created_at', { ascending: false }),
        ]);

        if (profRes.data) {
            const rawEd = Array.isArray(profRes.data.editorial_photos)
                ? profRes.data.editorial_photos[0]
                : profRes.data.editorial_photos;

            const mergedLookbook = [0, 1, 2].map((i) => ({
                ...DEFAULT_EDITORIAL.lookbook[i],
                ...(rawEd?.lookbook?.[i] || {}),
            }));

            setProfile({
                ...profRes.data,
                stats: Array.isArray(profRes.data.stats) ? profRes.data.stats : [],
                editorial_photos: {
                    about_main_url: rawEd?.about_main_url || '',
                    about_inset_url: rawEd?.about_inset_url || '',
                    lookbook: mergedLookbook,
                },
            });
        }

        if (reelsRes.data) setReels(reelsRes.data);
        if (collabRes.data) setCollaborations(collabRes.data);
        if (srvRes.data) setServices(srvRes.data);
        if (enqRes.data) setEnquiries(enqRes.data);
    }, [authState.session]);

    useEffect(() => {
        if (authState.session) {
            loadWorkspaceData();
        }
    }, [authState.session, loadWorkspaceData]);

    // Auth Handlers
    const handleLogin = async (e) => {
        e.preventDefault();
        if (!supabase) return;
        setLoggingIn(true);
        setAuthState((prev) => ({ ...prev, error: '' }));

        try {
            const rawIdentifier = loginForm.identifier.trim();
            let emailToUse = rawIdentifier;

            const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawIdentifier);
            if (!looksLikeEmail) {
                const { data: resolvedEmail, error: rpcError } = await supabase.rpc(
                    'resolve_admin_email',
                    { p_identifier: rawIdentifier }
                );

                if (rpcError || !resolvedEmail) {
                    throw new Error('Invalid user ID or password.');
                }
                emailToUse = resolvedEmail;
            }

            const { error } = await supabase.auth.signInWithPassword({
                email: emailToUse,
                password: loginForm.password,
            });

            if (error) {
                throw new Error('Invalid user ID or password.');
            }

            setShowPassword(false);
        } catch (err) {
            setAuthState((prev) => ({
                ...prev,
                error: err.message || 'Unable to sign in.',
            }));
        } finally {
            setLoggingIn(false);
        }
    };

    const handleSignOut = async () => {
        setShowPassword(false);
        setPendingDelete(null);
        if (supabase) await supabase.auth.signOut();
    };

    // 1. Save Profile, Photos & Metrics
    const handleSaveProfile = async (e) => {
        e.preventDefault();
        const cleanStats = profile.stats
            .filter((s) => (s.label || '').trim() || (s.value || '').trim())
            .slice(0, MAX_HERO_METRICS);

        const payload = {
            id: 1,
            display_name: profile.display_name,
            handle: profile.handle,
            tagline: profile.tagline,
            bio: profile.bio,
            hero_thumbnail_url: profile.hero_thumbnail_url || null,
            contact_email: profile.contact_email,
            instagram_url: profile.instagram_url,
            youtube_url: profile.youtube_url,
            tiktok_url: profile.tiktok_url,
            stats: cleanStats,
            editorial_photos: profile.editorial_photos,
            updated_at: new Date().toISOString(),
        };

        const { error } = await supabase.from('creator_profile').upsert(payload);
        if (error) {
            notify('error', error.message);
        } else {
            setProfile((prev) => ({ ...prev, stats: cleanStats }));
            notify('success', 'Profile, photos & metrics updated live!');
        }
    };

    const handleConfirmDeleteStat = (idx) => {
        setProfile((prev) => ({
            ...prev,
            stats: prev.stats.filter((_, i) => i !== idx),
        }));
        setPendingDelete(null);
        notify('success', 'Metric removed. Click "Save All Changes" at the top to publish.');
    };

    // 2. Reels CRUD
    const handleSaveReel = async (reelData) => {
        if (reelData.id) {
            const { id, ...updates } = reelData;
            const { error } = await supabase.from('reels').update(updates).eq('id', id);
            if (error) throw error;
            notify('success', 'Reel updated.');
        } else {
            const { error } = await supabase.from('reels').insert(reelData);
            if (error) throw error;
            notify('success', 'New reel published to portfolio.');
        }
        loadWorkspaceData();
    };

    const handleDeleteReel = async (id) => {
        if (!supabase) return;
        const key = `reel-${id}`;
        setDeletingKey(key);

        const { data, error } = await supabase
            .from('reels')
            .delete()
            .eq('id', id)
            .select('id');

        setDeletingKey(null);

        if (error) {
            notify('error', `Could not delete reel: ${error.message}`);
            return;
        }

        if (!data || data.length === 0) {
            notify('error', 'Deletion could not be verified. Check admin permissions.');
            return;
        }

        setPendingDelete(null);
        setReels((prev) => prev.filter((item) => item.id !== id));
        notify('success', 'Reel deleted permanently.');
    };

    // 3. Collaborations & Floating Bubbles CRUD
    const cardCollaborations = collaborations.filter(
        (c) => (c.feedback_type || 'card') === 'card'
    );
    const bubbleCollaborations = collaborations.filter(
        (c) => c.feedback_type === 'bubble'
    );

    const handleSaveCollab = async (e) => {
        e.preventDefault();
        const type = collabDraft.feedback_type === 'bubble' ? 'bubble' : 'card';

        if (!collabDraft.id) {
            if (type === 'card' && cardCollaborations.length >= MAX_FEEDBACK_CARDS) {
                notify('error', `Maximum of ${MAX_FEEDBACK_CARDS} feedback cards allowed.`);
                return;
            }
            if (type === 'bubble' && bubbleCollaborations.length >= MAX_COMMENT_BUBBLES) {
                notify(
                    'error',
                    `Maximum of ${MAX_COMMENT_BUBBLES} floating comment bubbles allowed.`
                );
                return;
            }
        }

        const payload =
            type === 'bubble'
                ? {
                    feedback_type: 'bubble',
                    brand_name: (collabDraft.brand_name || '').trim(),
                    testimonial_quote: (collabDraft.testimonial_quote || '').trim(),
                    campaign_type: '',
                    highlight_metric: '',
                    client_role: '',
                    sort_order: Number(collabDraft.sort_order) || 0,
                    is_featured: true,
                }
                : {
                    feedback_type: 'card',
                    brand_name: (collabDraft.brand_name || '').trim(),
                    campaign_type: (collabDraft.campaign_type || '').trim(),
                    highlight_metric: (collabDraft.highlight_metric || '').trim(),
                    testimonial_quote: (collabDraft.testimonial_quote || '').trim(),
                    client_role: (collabDraft.client_role || '').trim(),
                    sort_order: Number(collabDraft.sort_order) || 0,
                    is_featured: true,
                };

        const { error } = collabDraft.id
            ? await supabase.from('collaborations').update(payload).eq('id', collabDraft.id)
            : await supabase.from('collaborations').insert(payload);

        if (error) notify('error', error.message);
        else {
            setCollabDraft(null);
            notify(
                'success',
                type === 'bubble'
                    ? 'Floating comment bubble saved!'
                    : 'Featured feedback card saved!'
            );
            loadWorkspaceData();
        }
    };

    const handleDeleteCollab = async (id) => {
        if (!supabase) return;
        const key = `collab-${id}`;
        setDeletingKey(key);

        const { data, error } = await supabase
            .from('collaborations')
            .delete()
            .eq('id', id)
            .select('id');

        setDeletingKey(null);

        if (error) {
            notify('error', `Could not delete item: ${error.message}`);
            return;
        }

        if (!data || data.length === 0) {
            notify('error', 'Deletion could not be verified. Check admin permissions.');
            return;
        }

        setPendingDelete(null);
        setCollaborations((prev) => prev.filter((item) => item.id !== id));
        notify('success', 'Deleted from collaborations and database.');
    };

    // 4. Packages / Services CRUD
    const handleSaveService = async (e) => {
        e.preventDefault();
        const deliverablesList = serviceDraft.deliverablesText
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean);

        const payload = {
            title: serviceDraft.title.trim(),
            subtitle: serviceDraft.subtitle.trim(),
            badge: serviceDraft.badge.trim(),
            deliverables: deliverablesList,
            sort_order: Number(serviceDraft.sort_order) || 0,
        };

        const { error } = serviceDraft.id
            ? await supabase.from('services').update(payload).eq('id', serviceDraft.id)
            : await supabase.from('services').insert(payload);

        if (error) notify('error', error.message);
        else {
            setServiceDraft(null);
            notify('success', 'UGC package saved.');
            loadWorkspaceData();
        }
    };

    const handleDeleteService = async (id) => {
        if (!supabase) return;
        const key = `service-${id}`;
        setDeletingKey(key);

        const { data, error } = await supabase
            .from('services')
            .delete()
            .eq('id', id)
            .select('id');

        setDeletingKey(null);

        if (error) {
            notify('error', `Could not delete package: ${error.message}`);
            return;
        }

        if (!data || data.length === 0) {
            notify('error', 'Deletion could not be verified. Check admin permissions.');
            return;
        }

        setPendingDelete(null);
        setServices((prev) => prev.filter((item) => item.id !== id));
        notify('success', 'UGC package deleted permanently.');
    };

    // 5. Enquiries Status & Steady Delete
    const handleEnquiryStatus = async (id, status) => {
        const { error } = await supabase
            .from('enquiries')
            .update({ status })
            .eq('id', id);
        if (!error) loadWorkspaceData();
    };

    const handleDeleteEnquiry = async (id) => {
        if (!supabase) return;
        const key = `enquiry-${id}`;
        setDeletingKey(key);

        const { data, error } = await supabase
            .from('enquiries')
            .delete()
            .eq('id', id)
            .select('id');

        setDeletingKey(null);

        if (error) {
            notify('error', `Could not delete notification: ${error.message}`);
            return;
        }

        if (!data || data.length === 0) {
            notify('error', 'Deletion could not be verified. Check admin permissions.');
            return;
        }

        setPendingDelete(null);
        setEnquiries((prev) => prev.filter((item) => item.id !== id));
        notify('success', 'Notification deleted from Brand Inbox and database.');
    };

    // Loading / Auth Gate Screens
    if (authState.checking) {
        return (
            <div className="admin-auth-page">
                <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem' }}>
                    Verifying Studio Session...
                </p>
            </div>
        );
    }

    if (!authState.session) {
        return (
            <div className="admin-auth-page">
                <div className="admin-auth-backdrop" aria-hidden="true">
                    <div className="admin-auth-grid" />
                    <div className="admin-auth-ring admin-auth-ring--outer" />
                    <div className="admin-auth-ring admin-auth-ring--inner" />
                    <span className="admin-auth-orb admin-auth-orb--rose" />
                    <span className="admin-auth-orb admin-auth-orb--champagne" />

                    <div className="admin-auth-float admin-auth-float--tl">
                        <span className="admin-auth-float__dot" />
                        <span>Shrijita Maitra • Creator Atelier</span>
                    </div>

                    <div className="admin-auth-float admin-auth-float--br">
                        <Sparkles size={13} />
                        <span>Reels • Lookbook • Brand Love</span>
                    </div>
                </div>

                <a href="/" className="admin-auth-back">
                    <ArrowLeft size={14} />
                    <span>Back to Portfolio</span>
                </a>

                <div className="admin-auth-card">
                    <div className="eyebrow-pill admin-auth-card__eyebrow">
                        <Lock size={13} />
                        <span>Private Creator Access</span>
                    </div>
                    <h1 className="admin-auth-card__title">Creator Studio</h1>
                    <p className="admin-auth-card__sub">
                        Sign in with your creator user ID and password to update photos, reels, and brand inquiries.
                    </p>

                    <form className="admin-stack" onSubmit={handleLogin}>
                        <div className="admin-field">
                            <label htmlFor="admin-userid" className="admin-label">
                                User ID
                            </label>
                            <input
                                id="admin-userid"
                                type="text"
                                required
                                autoComplete="username"
                                className="admin-input"
                                placeholder="tiya"
                                value={loginForm.identifier}
                                onChange={(e) =>
                                    setLoginForm({ ...loginForm, identifier: e.target.value })
                                }
                            />
                        </div>

                        <div className="admin-field">
                            <label htmlFor="admin-password" className="admin-label">
                                Password
                            </label>
                            <div className="admin-password-wrap">
                                <input
                                    id="admin-password"
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    autoComplete="current-password"
                                    className="admin-input"
                                    placeholder="••••••••"
                                    value={loginForm.password}
                                    onChange={(e) =>
                                        setLoginForm({ ...loginForm, password: e.target.value })
                                    }
                                />
                                <button
                                    type="button"
                                    className="admin-password-toggle"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    title={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            </div>
                        </div>

                        {authState.error && (
                            <div className="admin-alert admin-alert--error">
                                <AlertCircle size={16} />
                                <span>{authState.error}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="admin-btn admin-btn--primary"
                            style={{ width: '100%', marginTop: '0.25rem' }}
                            disabled={loggingIn}
                        >
                            {loggingIn ? 'Signing In...' : 'Enter Studio'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    const unreadEnquiries = enquiries.filter((e) => e.status === 'new').length;

    return (
        <AdminLayout
            activeTab={activeTab}
            onTabChange={handleTabChange}
            adminRole={authState.role}
            unreadCount={unreadEnquiries}
            onSignOut={handleSignOut}
        >
            {banner.text && (
                <div
                    className={`admin-alert ${banner.type === 'error' ? 'admin-alert--error' : 'admin-alert--success'
                        }`}
                    style={{ marginBottom: '1.25rem' }}
                >
                    {banner.type === 'error' ? (
                        <AlertCircle size={17} />
                    ) : (
                        <CheckCircle2 size={17} />
                    )}
                    <span>{banner.text}</span>
                </div>
            )}

            {/* TAB 1: PROFILE & PHOTOS */}
            {activeTab === 'profile' && (
                <form onSubmit={handleSaveProfile}>
                    <div className="admin-card">
                        <div className="admin-card__header">
                            <div>
                                <h2 className="admin-card__title">Creator Identity &amp; Links</h2>
                                <p className="admin-card__sub">
                                    Updates your Hero, About bio, social pills, and direct contact email.
                                </p>
                            </div>
                            <button type="submit" className="admin-btn admin-btn--primary">
                                <Save size={15} /> Save All Changes
                            </button>
                        </div>

                        <div className="admin-stack">
                            <div className="admin-grid-2">
                                <div className="admin-field">
                                    <label className="admin-label">Display Name</label>
                                    <input
                                        type="text"
                                        className="admin-input"
                                        value={profile.display_name || ''}
                                        onChange={(e) =>
                                            setProfile({ ...profile, display_name: e.target.value })
                                        }
                                    />
                                </div>
                                <div className="admin-field">
                                    <label className="admin-label">Creator Handle</label>
                                    <input
                                        type="text"
                                        className="admin-input"
                                        value={profile.handle || ''}
                                        onChange={(e) => setProfile({ ...profile, handle: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="admin-field">
                                <label className="admin-label">Hero Tagline</label>
                                <input
                                    type="text"
                                    className="admin-input"
                                    value={profile.tagline || ''}
                                    onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
                                />
                            </div>

                            <div className="admin-field">
                                <label className="admin-label">About Story / Bio</label>
                                <textarea
                                    rows={4}
                                    className="admin-textarea"
                                    value={profile.bio || ''}
                                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                                />
                            </div>

                            <div className="admin-grid-2">
                                <div className="admin-field">
                                    <label className="admin-label">Direct Brand Email</label>
                                    <input
                                        type="email"
                                        className="admin-input"
                                        value={profile.contact_email || ''}
                                        onChange={(e) =>
                                            setProfile({ ...profile, contact_email: e.target.value })
                                        }
                                    />
                                </div>
                                <div className="admin-field">
                                    <label className="admin-label">Instagram Profile URL</label>
                                    <input
                                        type="url"
                                        className="admin-input"
                                        value={profile.instagram_url || ''}
                                        onChange={(e) =>
                                            setProfile({ ...profile, instagram_url: e.target.value })
                                        }
                                    />
                                </div>
                            </div>

                            <div className="admin-grid-2">
                                <div className="admin-field">
                                    <label className="admin-label">YouTube Channel URL</label>
                                    <input
                                        type="url"
                                        className="admin-input"
                                        value={profile.youtube_url || ''}
                                        onChange={(e) =>
                                            setProfile({ ...profile, youtube_url: e.target.value })
                                        }
                                    />
                                </div>
                                <div className="admin-field">
                                    <label className="admin-label">TikTok Profile URL (Optional)</label>
                                    <input
                                        type="url"
                                        className="admin-input"
                                        value={profile.tiktok_url || ''}
                                        onChange={(e) =>
                                            setProfile({ ...profile, tiktok_url: e.target.value })
                                        }
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Editorial Photos Manager */}
                    <div className="admin-card">
                        <div className="admin-card__header">
                            <div>
                                <h2 className="admin-card__title">Portfolio Photography</h2>
                                <p className="admin-card__sub">
                                    Upload or swap your Hero portrait, About collaboration frames, and 3-card Lookbook.
                                </p>
                            </div>
                        </div>

                        <div className="admin-stack">
                            <ThumbnailUploader
                                label="Hero Portrait & Contact Avatar (4:5)"
                                value={profile.hero_thumbnail_url || ''}
                                onChange={(url) => setProfile({ ...profile, hero_thumbnail_url: url })}
                                folder="hero"
                            />

                            <div className="admin-grid-2">
                                <ThumbnailUploader
                                    label="About Tilted Frame 01 — Left (3:4)"
                                    value={profile.editorial_photos?.about_main_url || ''}
                                    onChange={(url) =>
                                        setProfile({
                                            ...profile,
                                            editorial_photos: {
                                                ...profile.editorial_photos,
                                                about_main_url: url,
                                            },
                                        })
                                    }
                                    folder="about"
                                />

                                <ThumbnailUploader
                                    label="About Tilted Frame 02 — Right (3:4)"
                                    value={profile.editorial_photos?.about_inset_url || ''}
                                    onChange={(url) =>
                                        setProfile({
                                            ...profile,
                                            editorial_photos: {
                                                ...profile.editorial_photos,
                                                about_inset_url: url,
                                            },
                                        })
                                    }
                                    folder="about"
                                />
                            </div>

                            <div className="admin-grid-3">
                                {[0, 1, 2].map((idx) => {
                                    const frame = profile.editorial_photos?.lookbook?.[idx] || {
                                        url: '',
                                        tag: '',
                                        caption: '',
                                    };
                                    const updateFrame = (patch) => {
                                        const nextLookbook = [...(profile.editorial_photos?.lookbook || [])];
                                        nextLookbook[idx] = { ...frame, ...patch };
                                        setProfile({
                                            ...profile,
                                            editorial_photos: {
                                                ...profile.editorial_photos,
                                                lookbook: nextLookbook,
                                            },
                                        });
                                    };

                                    return (
                                        <div key={`lb-edit-${idx}`} className="admin-subbox">
                                            <ThumbnailUploader
                                                label={`Lookbook Frame 0${idx + 1}`}
                                                hint="4:5"
                                                value={frame.url || ''}
                                                onChange={(url) => updateFrame({ url })}
                                                folder="lookbook"
                                            />
                                            <input
                                                type="text"
                                                className="admin-input"
                                                placeholder="Pill Tag (e.g. 01 • On Set)"
                                                value={frame.tag || ''}
                                                onChange={(e) => updateFrame({ tag: e.target.value })}
                                            />
                                            <input
                                                type="text"
                                                className="admin-input"
                                                placeholder="Caption"
                                                value={frame.caption || ''}
                                                onChange={(e) => updateFrame({ caption: e.target.value })}
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Key Performance Stats (Max 4) — Side-by-Side Metric Pairs */}
                    <div className="admin-card">
                        <div className="admin-card__header">
                            <div>
                                <h2 className="admin-card__title">
                                    Hero Highlight Metrics ({profile.stats.length} / {MAX_HERO_METRICS})
                                </h2>
                                <p className="admin-card__sub">
                                    Up to {MAX_HERO_METRICS} key numbers displayed directly below your Hero portrait.
                                </p>
                            </div>
                            <button
                                type="button"
                                className="admin-btn admin-btn--ghost"
                                disabled={profile.stats.length >= MAX_HERO_METRICS}
                                onClick={() => {
                                    if (profile.stats.length >= MAX_HERO_METRICS) return;
                                    setProfile({
                                        ...profile,
                                        stats: [...profile.stats, { label: '', value: '' }],
                                    });
                                }}
                            >
                                <Plus size={14} />
                                {profile.stats.length >= MAX_HERO_METRICS
                                    ? `Max ${MAX_HERO_METRICS} Reached`
                                    : 'Add Metric'}
                            </button>
                        </div>

                        {profile.stats.length > 0 && (
                            <div className="admin-metric-headings" aria-hidden="true">
                                <span>Number</span>
                                <span>Caption / Label</span>
                                <span />
                            </div>
                        )}

                        <div className="admin-stack">
                            {profile.stats.map((stat, idx) => {
                                const isConfirming =
                                    pendingDelete?.type === 'stat' && pendingDelete?.id === idx;

                                return (
                                    <div key={`stat-${idx}`} className="admin-stat-row">
                                        <div className="admin-metric-pair">
                                            <input
                                                type="text"
                                                className="admin-input admin-metric-pair__val"
                                                placeholder="200K+"
                                                aria-label={`Metric ${idx + 1} number`}
                                                value={stat.value || ''}
                                                onChange={(e) => {
                                                    const next = [...profile.stats];
                                                    next[idx] = { ...next[idx], value: e.target.value };
                                                    setProfile({ ...profile, stats: next });
                                                }}
                                            />
                                            <input
                                                type="text"
                                                className="admin-input admin-metric-pair__label"
                                                placeholder="Total Organic Views"
                                                aria-label={`Metric ${idx + 1} label`}
                                                value={stat.label || ''}
                                                onChange={(e) => {
                                                    const next = [...profile.stats];
                                                    next[idx] = { ...next[idx], label: e.target.value };
                                                    setProfile({ ...profile, stats: next });
                                                }}
                                            />
                                            <button
                                                type="button"
                                                className="admin-btn admin-btn--danger admin-icon-btn"
                                                onClick={() =>
                                                    setPendingDelete(
                                                        isConfirming ? null : { type: 'stat', id: idx }
                                                    )
                                                }
                                                aria-label="Remove metric"
                                                title="Remove metric"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>

                                        {isConfirming && (
                                            <SteadyDeleteConfirm
                                                message={`Remove metric "${stat.value || stat.label || `#${idx + 1}`
                                                    }" from your profile?`}
                                                isDeleting={false}
                                                onCancel={() => setPendingDelete(null)}
                                                onConfirm={() => handleConfirmDeleteStat(idx)}
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </form>
            )}

            {/* TAB 2: REELS */}
            {activeTab === 'reels' && (
                <div className="admin-card">
                    <div className="admin-card__header">
                        <div>
                            <h2 className="admin-card__title">Reels Carousel ({reels.length})</h2>
                            <p className="admin-card__sub">
                                Add, reorder, or hide Instagram Reels, YouTube Shorts, and TikToks.
                            </p>
                        </div>
                        <button
                            type="button"
                            className="admin-btn admin-btn--primary"
                            onClick={() => setReelModal({ open: true, item: null })}
                        >
                            <Plus size={15} /> Add Reel
                        </button>
                    </div>

                    <div className="admin-stack">
                        {reels.map((item) => {
                            const isConfirming =
                                pendingDelete?.type === 'reel' && pendingDelete?.id === item.id;
                            const isDeleting = deletingKey === `reel-${item.id}`;

                            return (
                                <div key={item.id} className="admin-list-item">
                                    <div className="admin-list-item__info">
                                        {item.thumbnail_url ? (
                                            <img
                                                src={item.thumbnail_url}
                                                alt={item.title}
                                                className="admin-list-item__thumb"
                                            />
                                        ) : (
                                            <div className="admin-list-item__thumb" />
                                        )}
                                        <div className="admin-list-item__body">
                                            <div className="admin-list-item__title">{item.title}</div>
                                            <div className="admin-list-item__meta">
                                                {item.platform} &bull; {item.category} &bull; Order #{item.sort_order ?? 0}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="admin-item-actions">
                                        <span
                                            className={`admin-pill ${item.status === 'draft' ? 'admin-pill--draft' : ''
                                                }`}
                                        >
                                            {item.status}
                                        </span>
                                        <div className="admin-item-actions__btns">
                                            <button
                                                type="button"
                                                className="admin-btn admin-btn--ghost"
                                                onClick={() => setReelModal({ open: true, item })}
                                            >
                                                <Pencil size={14} /> Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="admin-btn admin-btn--danger admin-icon-btn"
                                                onClick={() =>
                                                    setPendingDelete(
                                                        isConfirming ? null : { type: 'reel', id: item.id }
                                                    )
                                                }
                                                aria-label={`Delete ${item.title}`}
                                                title={`Delete ${item.title}`}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>

                                    {isConfirming && (
                                        <SteadyDeleteConfirm
                                            message={`Permanently delete "${item.title}" from your reels and database?`}
                                            isDeleting={isDeleting}
                                            onCancel={() => setPendingDelete(null)}
                                            onConfirm={() => handleDeleteReel(item.id)}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <ReelEditorModal
                        isOpen={reelModal.open}
                        reel={reelModal.item}
                        onClose={() => setReelModal({ open: false, item: null })}
                        onSave={handleSaveReel}
                    />
                </div>
            )}

            {/* TAB 3: BRAND COLLABORATIONS */}
            {activeTab === 'collaborations' && (
                <>
                    {collabDraft && (
                        <div className="admin-card">
                            <div className="admin-card__header">
                                <div>
                                    <h2 className="admin-card__title">
                                        {collabDraft.feedback_type === 'bubble'
                                            ? collabDraft.id
                                                ? 'Edit Floating Comment Bubble'
                                                : 'New Floating Comment Bubble'
                                            : collabDraft.id
                                                ? 'Edit Featured Feedback Card'
                                                : 'New Featured Feedback Card'}
                                    </h2>
                                    <p className="admin-card__sub">
                                        {collabDraft.feedback_type === 'bubble'
                                            ? 'Short brand love note shown inside a frosted floating bubble (wrapped in double quotes).'
                                            : 'Detailed brand testimonial card stacked on the left (bottom on mobile).'}
                                    </p>
                                </div>
                            </div>

                            <form className="admin-stack" onSubmit={handleSaveCollab}>
                                {collabDraft.feedback_type === 'bubble' ? (
                                    <>
                                        <div className="admin-grid-2">
                                            <div className="admin-field">
                                                <label className="admin-label">Brand Name *</label>
                                                <input
                                                    type="text"
                                                    required
                                                    className="admin-input"
                                                    placeholder="e.g. Elle 18 India"
                                                    value={collabDraft.brand_name || ''}
                                                    onChange={(e) =>
                                                        setCollabDraft({ ...collabDraft, brand_name: e.target.value })
                                                    }
                                                />
                                            </div>
                                            <div className="admin-field">
                                                <label className="admin-label">Slot Order (0–4)</label>
                                                <input
                                                    type="number"
                                                    className="admin-input"
                                                    value={collabDraft.sort_order ?? 0}
                                                    onChange={(e) =>
                                                        setCollabDraft({ ...collabDraft, sort_order: e.target.value })
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="admin-field">
                                            <label className="admin-label">
                                                Short Brand Comment * (displayed in “double quotes”)
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                maxLength={95}
                                                className="admin-input"
                                                placeholder="e.g. Love love! Such aesthetic framing ✨"
                                                value={collabDraft.testimonial_quote || ''}
                                                onChange={(e) =>
                                                    setCollabDraft({
                                                        ...collabDraft,
                                                        testimonial_quote: e.target.value,
                                                    })
                                                }
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="admin-grid-2">
                                            <div className="admin-field">
                                                <label className="admin-label">Brand Name *</label>
                                                <input
                                                    type="text"
                                                    required
                                                    className="admin-input"
                                                    placeholder="e.g. Purple Jewels"
                                                    value={collabDraft.brand_name || ''}
                                                    onChange={(e) =>
                                                        setCollabDraft({ ...collabDraft, brand_name: e.target.value })
                                                    }
                                                />
                                            </div>
                                            <div className="admin-field">
                                                <label className="admin-label">Highlight Metric</label>
                                                <input
                                                    type="text"
                                                    className="admin-input"
                                                    placeholder="e.g. 2K+ views"
                                                    value={collabDraft.highlight_metric || ''}
                                                    onChange={(e) =>
                                                        setCollabDraft({
                                                            ...collabDraft,
                                                            highlight_metric: e.target.value,
                                                        })
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="admin-grid-2">
                                            <div className="admin-field">
                                                <label className="admin-label">Deliverables</label>
                                                <input
                                                    type="text"
                                                    className="admin-input"
                                                    placeholder="e.g. Paid Ad Hooks + Organic Reel"
                                                    value={collabDraft.campaign_type || ''}
                                                    onChange={(e) =>
                                                        setCollabDraft({
                                                            ...collabDraft,
                                                            campaign_type: e.target.value,
                                                        })
                                                    }
                                                />
                                            </div>
                                            <div className="admin-field">
                                                <label className="admin-label">Client Name &amp; Role</label>
                                                <input
                                                    type="text"
                                                    className="admin-input"
                                                    placeholder="e.g. Team Purple Jewels"
                                                    value={collabDraft.client_role || ''}
                                                    onChange={(e) =>
                                                        setCollabDraft({
                                                            ...collabDraft,
                                                            client_role: e.target.value,
                                                        })
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="admin-field">
                                            <label className="admin-label">Detailed Testimonial Quote *</label>
                                            <textarea
                                                rows={3}
                                                required
                                                className="admin-textarea"
                                                placeholder="You have made such a beautiful post..."
                                                value={collabDraft.testimonial_quote || ''}
                                                onChange={(e) =>
                                                    setCollabDraft({
                                                        ...collabDraft,
                                                        testimonial_quote: e.target.value,
                                                    })
                                                }
                                            />
                                        </div>
                                    </>
                                )}

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                                    <button
                                        type="button"
                                        className="admin-btn admin-btn--ghost"
                                        onClick={() => setCollabDraft(null)}
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="admin-btn admin-btn--primary">
                                        <Save size={14} /> Save
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Section A: Featured Feedback Cards (Max 3) */}
                    <div className="admin-card">
                        <div className="admin-card__header">
                            <div>
                                <h2 className="admin-card__title">
                                    Featured Feedback Cards ({cardCollaborations.length} / {MAX_FEEDBACK_CARDS})
                                </h2>
                                <p className="admin-card__sub">
                                    Stacked on the left on laptops (bottom on mobile). Maximum {MAX_FEEDBACK_CARDS} cards.
                                </p>
                            </div>
                            <button
                                type="button"
                                className="admin-btn admin-btn--primary"
                                disabled={cardCollaborations.length >= MAX_FEEDBACK_CARDS}
                                onClick={() =>
                                    setCollabDraft({
                                        feedback_type: 'card',
                                        brand_name: '',
                                        campaign_type: '',
                                        highlight_metric: '',
                                        testimonial_quote: '',
                                        client_role: '',
                                        sort_order: cardCollaborations.length,
                                    })
                                }
                            >
                                <Plus size={15} />
                                {cardCollaborations.length >= MAX_FEEDBACK_CARDS
                                    ? `Max ${MAX_FEEDBACK_CARDS} Reached`
                                    : 'Add Feedback Card'}
                            </button>
                        </div>

                        {cardCollaborations.length === 0 ? (
                            <p className="admin-card__sub">No featured feedback cards added yet.</p>
                        ) : (
                            <div className="admin-stack">
                                {cardCollaborations.map((c) => {
                                    const isConfirming =
                                        pendingDelete?.type === 'collab' && pendingDelete?.id === c.id;
                                    const isDeleting = deletingKey === `collab-${c.id}`;

                                    return (
                                        <div key={c.id} className="admin-list-item">
                                            <div className="admin-list-item__body">
                                                <div className="admin-list-item__title">
                                                    {c.brand_name}{' '}
                                                    {c.highlight_metric && (
                                                        <span className="admin-pill" style={{ marginLeft: '0.4rem' }}>
                                                            {c.highlight_metric}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="admin-list-item__meta">
                                                    “{c.testimonial_quote}”
                                                </div>
                                            </div>

                                            <div className="admin-item-actions">
                                                <span />
                                                <div className="admin-item-actions__btns">
                                                    <button
                                                        type="button"
                                                        className="admin-btn admin-btn--ghost"
                                                        onClick={() => setCollabDraft({ ...c, feedback_type: 'card' })}
                                                    >
                                                        <Pencil size={14} /> Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="admin-btn admin-btn--danger admin-icon-btn"
                                                        onClick={() =>
                                                            setPendingDelete(
                                                                isConfirming ? null : { type: 'collab', id: c.id }
                                                            )
                                                        }
                                                        aria-label={`Delete ${c.brand_name}`}
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </div>

                                            {isConfirming && (
                                                <SteadyDeleteConfirm
                                                    message={`Permanently delete "${c.brand_name}" feedback card from your collaborations and database?`}
                                                    isDeleting={isDeleting}
                                                    onCancel={() => setPendingDelete(null)}
                                                    onConfirm={() => handleDeleteCollab(c.id)}
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Section B: Frosted Floating Comment Bubbles (Max 5) */}
                    <div className="admin-card">
                        <div className="admin-card__header">
                            <div>
                                <h2 className="admin-card__title">
                                    Floating Brand Bubbles ({bubbleCollaborations.length} / {MAX_COMMENT_BUBBLES})
                                </h2>
                                <p className="admin-card__sub">
                                    Short crisp comments drifting in frosted-glass bubbles on the right (top on mobile). Maximum {MAX_COMMENT_BUBBLES}.
                                </p>
                            </div>
                            <button
                                type="button"
                                className="admin-btn admin-btn--primary"
                                disabled={bubbleCollaborations.length >= MAX_COMMENT_BUBBLES}
                                onClick={() =>
                                    setCollabDraft({
                                        feedback_type: 'bubble',
                                        brand_name: '',
                                        testimonial_quote: '',
                                        sort_order: bubbleCollaborations.length,
                                    })
                                }
                            >
                                <MessageCircleHeart size={15} />
                                {bubbleCollaborations.length >= MAX_COMMENT_BUBBLES
                                    ? `Max ${MAX_COMMENT_BUBBLES} Reached`
                                    : 'Add Comment Bubble'}
                            </button>
                        </div>

                        {bubbleCollaborations.length === 0 ? (
                            <p className="admin-card__sub">
                                No floating comment bubbles yet — add up to {MAX_COMMENT_BUBBLES} short brand remarks.
                            </p>
                        ) : (
                            <div className="admin-stack">
                                {bubbleCollaborations.map((b) => {
                                    const isConfirming =
                                        pendingDelete?.type === 'collab' && pendingDelete?.id === b.id;
                                    const isDeleting = deletingKey === `collab-${b.id}`;

                                    return (
                                        <div key={b.id} className="admin-list-item">
                                            <div className="admin-list-item__body">
                                                <div className="admin-list-item__title">
                                                    “{b.testimonial_quote}”
                                                </div>
                                                <div className="admin-list-item__meta">{b.brand_name}</div>
                                            </div>

                                            <div className="admin-item-actions">
                                                <span />
                                                <div className="admin-item-actions__btns">
                                                    <button
                                                        type="button"
                                                        className="admin-btn admin-btn--ghost"
                                                        onClick={() => setCollabDraft({ ...b, feedback_type: 'bubble' })}
                                                    >
                                                        <Pencil size={14} /> Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="admin-btn admin-btn--danger admin-icon-btn"
                                                        onClick={() =>
                                                            setPendingDelete(
                                                                isConfirming ? null : { type: 'collab', id: b.id }
                                                            )
                                                        }
                                                        aria-label={`Delete ${b.brand_name} bubble`}
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </div>

                                            {isConfirming && (
                                                <SteadyDeleteConfirm
                                                    message={`Permanently delete this "${b.brand_name}" comment bubble from your collaborations and database?`}
                                                    isDeleting={isDeleting}
                                                    onCancel={() => setPendingDelete(null)}
                                                    onConfirm={() => handleDeleteCollab(b.id)}
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* TAB 4: UGC PACKAGES */}
            {activeTab === 'services' && (
                <div className="admin-card">
                    <div className="admin-card__header">
                        <div>
                            <h2 className="admin-card__title">UGC Packages ({services.length})</h2>
                            <p className="admin-card__sub">
                                Customize the collaboration packages and deliverables shown on your site.
                            </p>
                        </div>
                        <button
                            type="button"
                            className="admin-btn admin-btn--primary"
                            onClick={() =>
                                setServiceDraft({
                                    title: '',
                                    subtitle: '',
                                    badge: 'Popular',
                                    deliverablesText: '',
                                    sort_order: services.length,
                                })
                            }
                        >
                            <Plus size={15} /> Add Package
                        </button>
                    </div>

                    {serviceDraft && (
                        <form
                            className="admin-subbox"
                            style={{ marginBottom: '1.25rem' }}
                            onSubmit={handleSaveService}
                        >
                            <div className="admin-grid-2">
                                <input
                                    type="text"
                                    required
                                    className="admin-input"
                                    placeholder="Package Title (e.g. Single Hero UGC Video)"
                                    value={serviceDraft.title}
                                    onChange={(e) =>
                                        setServiceDraft({ ...serviceDraft, title: e.target.value })
                                    }
                                />
                                <input
                                    type="text"
                                    className="admin-input"
                                    placeholder="Pill Badge (e.g. Most Popular)"
                                    value={serviceDraft.badge}
                                    onChange={(e) =>
                                        setServiceDraft({ ...serviceDraft, badge: e.target.value })
                                    }
                                />
                            </div>

                            <input
                                type="text"
                                className="admin-input"
                                placeholder="Short subtitle description"
                                value={serviceDraft.subtitle}
                                onChange={(e) =>
                                    setServiceDraft({ ...serviceDraft, subtitle: e.target.value })
                                }
                            />

                            <div className="admin-field">
                                <label className="admin-label">Deliverables (one bullet per line)</label>
                                <textarea
                                    rows={4}
                                    className="admin-textarea"
                                    placeholder={'1x 30–45s Vertical Video (9:16)\n2x Alternate Opening Hooks'}
                                    value={serviceDraft.deliverablesText}
                                    onChange={(e) =>
                                        setServiceDraft({
                                            ...serviceDraft,
                                            deliverablesText: e.target.value,
                                        })
                                    }
                                />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                                <button
                                    type="button"
                                    className="admin-btn admin-btn--ghost"
                                    onClick={() => setServiceDraft(null)}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="admin-btn admin-btn--primary">
                                    <Save size={14} /> Save Package
                                </button>
                            </div>
                        </form>
                    )}

                    <div className="admin-stack">
                        {services.map((srv) => {
                            const isConfirming =
                                pendingDelete?.type === 'service' && pendingDelete?.id === srv.id;
                            const isDeleting = deletingKey === `service-${srv.id}`;

                            return (
                                <div key={srv.id} className="admin-list-item">
                                    <div className="admin-list-item__body">
                                        <div className="admin-list-item__title">
                                            {srv.title}{' '}
                                            {srv.badge && (
                                                <span className="admin-pill" style={{ marginLeft: '0.4rem' }}>
                                                    {srv.badge}
                                                </span>
                                            )}
                                        </div>
                                        <div className="admin-list-item__meta">{srv.subtitle}</div>
                                    </div>

                                    <div className="admin-item-actions">
                                        <span />
                                        <div className="admin-item-actions__btns">
                                            <button
                                                type="button"
                                                className="admin-btn admin-btn--ghost"
                                                onClick={() =>
                                                    setServiceDraft({
                                                        ...srv,
                                                        deliverablesText: Array.isArray(srv.deliverables)
                                                            ? srv.deliverables.join('\n')
                                                            : '',
                                                    })
                                                }
                                            >
                                                <Pencil size={14} /> Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="admin-btn admin-btn--danger admin-icon-btn"
                                                onClick={() =>
                                                    setPendingDelete(
                                                        isConfirming ? null : { type: 'service', id: srv.id }
                                                    )
                                                }
                                                aria-label={`Delete ${srv.title}`}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>

                                    {isConfirming && (
                                        <SteadyDeleteConfirm
                                            message={`Permanently delete "${srv.title}" from your packages and database?`}
                                            isDeleting={isDeleting}
                                            onCancel={() => setPendingDelete(null)}
                                            onConfirm={() => handleDeleteService(srv.id)}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* TAB 5: BRAND ENQUIRIES INBOX */}
            {activeTab === 'enquiries' && (
                <div className="admin-card">
                    <div className="admin-card__header">
                        <div>
                            <h2 className="admin-card__title">Brand Inbox ({enquiries.length})</h2>
                            <p className="admin-card__sub">
                                Campaign briefs submitted through your portfolio contact form.
                            </p>
                        </div>
                    </div>

                    {enquiries.length === 0 ? (
                        <p className="admin-card__sub">No brand inquiries yet.</p>
                    ) : (
                        <div className="admin-stack">
                            {enquiries.map((enq) => {
                                const isConfirming =
                                    pendingDelete?.type === 'enquiry' && pendingDelete?.id === enq.id;
                                const isDeleting = deletingKey === `enquiry-${enq.id}`;

                                return (
                                    <div key={enq.id} className="admin-subbox">
                                        <div
                                            style={{
                                                display: 'flex',
                                                flexWrap: 'wrap',
                                                justifyContent: 'space-between',
                                                gap: '0.75rem',
                                            }}
                                        >
                                            <div>
                                                <div className="admin-list-item__title">
                                                    {enq.name}
                                                    {enq.brand_company ? ` — ${enq.brand_company}` : ''}
                                                </div>
                                                <div className="admin-list-item__meta">
                                                    {enq.email} &bull; {enq.collaboration_type} &bull;{' '}
                                                    {new Date(enq.created_at).toLocaleDateString()}
                                                </div>
                                            </div>

                                            <div className="admin-item-actions">
                                                <select
                                                    className="admin-select"
                                                    style={{ minHeight: '36px', width: 'auto' }}
                                                    value={enq.status || 'new'}
                                                    onChange={(e) => handleEnquiryStatus(enq.id, e.target.value)}
                                                >
                                                    <option value="new">New</option>
                                                    <option value="replied">Replied</option>
                                                    <option value="archived">Archived</option>
                                                </select>

                                                <a
                                                    href={`mailto:${enq.email}?subject=${encodeURIComponent(
                                                        `Re: ${enq.collaboration_type} Collaboration`
                                                    )}`}
                                                    className="admin-btn admin-btn--primary"
                                                    onClick={() => handleEnquiryStatus(enq.id, 'replied')}
                                                >
                                                    <Mail size={14} /> Reply
                                                </a>
                                            </div>
                                        </div>

                                        <p
                                            style={{
                                                fontSize: '0.9rem',
                                                lineHeight: 1.55,
                                                color: 'var(--ink-primary)',
                                                whiteSpace: 'pre-line',
                                            }}
                                        >
                                            {enq.message}
                                        </p>

                                        <div className="admin-enquiry-footer">
                                            {!isConfirming ? (
                                                <button
                                                    type="button"
                                                    className="admin-enquiry-delete-trigger"
                                                    onClick={() =>
                                                        setPendingDelete({ type: 'enquiry', id: enq.id })
                                                    }
                                                >
                                                    <CheckCircle2 size={14} />
                                                    <span>Connected with brand? Click to delete notification</span>
                                                </button>
                                            ) : (
                                                <SteadyDeleteConfirm
                                                    message="Permanently delete this notification from your inbox and database?"
                                                    isDeleting={isDeleting}
                                                    onCancel={() => setPendingDelete(null)}
                                                    onConfirm={() => handleDeleteEnquiry(enq.id)}
                                                />
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </AdminLayout>
    );
}