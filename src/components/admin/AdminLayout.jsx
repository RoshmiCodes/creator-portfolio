// src/components/admin/AdminLayout.jsx
import { useEffect, useRef } from 'react';
import {
  ArrowUpRight,
  Camera,
  Film,
  Inbox,
  LogOut,
  Package,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import './AdminLayout.css';

const NAV_TABS = [
  { id: 'profile', label: 'Profile & Photos', icon: Camera },
  { id: 'reels', label: 'Reels', icon: Film },
  { id: 'collaborations', label: 'Collaborations', icon: Sparkles },
  { id: 'services', label: 'Packages', icon: Package },
  { id: 'enquiries', label: 'Brand Inbox', icon: Inbox },
];

export default function AdminLayout({
  activeTab,
  onTabChange,
  adminRole,
  unreadCount = 0,
  onSignOut,
  children,
}) {
  const tabRefs = useRef({});

  // Keep the active pill centered inside the mobile horizontal dock
  useEffect(() => {
    const activeEl = tabRefs.current[activeTab];
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeTab]);

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar__inner">
          <div className="admin-brand">
            <img
              src="/logo.png"
              alt=""
              aria-hidden="true"
              className="admin-brand__logo"
            />
            <div className="admin-brand__meta">
              <span className="admin-brand__title">Creator Studio</span>
              <span className="admin-role-pill">
                <ShieldCheck size={11} strokeWidth={2.3} />
                <span>{adminRole || 'Admin'}</span>
              </span>
            </div>
          </div>

          <div className="admin-topbar__actions">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-btn admin-btn--ghost admin-topbar__action-btn admin-topbar__action-btn--live"
              aria-label="View Live Site"
              title="View Live Site"
            >
              <span className="admin-topbar__live-full">View Live Site</span>
              <span className="admin-topbar__live-short">Live</span>
              <ArrowUpRight size={15} strokeWidth={2.2} />
            </a>

            <button
              type="button"
              className="admin-btn admin-btn--ghost admin-topbar__action-btn admin-topbar__action-btn--signout"
              onClick={onSignOut}
              aria-label="Sign Out"
              title="Sign Out"
            >
              <LogOut size={15} strokeWidth={2.1} />
              <span className="admin-topbar__signout-label">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="admin-nav-wrap">
        <nav className="admin-tabs" aria-label="Admin sections">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                type="button"
                className={`admin-tab ${activeTab === tab.id ? 'is-active' : ''}`}
                onClick={() => onTabChange(tab.id)}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
                {tab.id === 'enquiries' && unreadCount > 0 && (
                  <span className="admin-tab__badge">{unreadCount}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <main className="admin-main">{children}</main>
    </div>
  );
}