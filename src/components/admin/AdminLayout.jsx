// src/components/admin/AdminLayout.jsx
import {
  Camera,
  ExternalLink,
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
  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar__inner">
          <div className="admin-brand">
            <span className="admin-brand__title">Creator Studio</span>
            <span className="admin-role-pill">
              <ShieldCheck size={13} />
              {adminRole || 'Admin'}
            </span>
          </div>

          <div className="admin-topbar__actions">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-btn admin-btn--ghost"
            >
              View Live Site <ExternalLink size={14} />
            </a>

            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              onClick={onSignOut}
            >
              <LogOut size={14} /> Sign Out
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
                type="button"
                className={`admin-tab ${activeTab === tab.id ? 'is-active' : ''}`}
                onClick={() => onTabChange(tab.id)}
              >
                <Icon size={16} />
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