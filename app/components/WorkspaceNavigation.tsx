import type { RefObject } from 'react';
import { ChevronRight, LocateFixed, Menu, Moon, Sun, X, type LucideIcon } from 'lucide-react';
import { Brand } from './Brand';

export type WorkspaceTab<T extends string> = {
  id: T;
  label: string;
  icon: LucideIcon;
};

/**
 * Responsive sidebar navigation drawer with keyboard Escape handling and theme toggle.
 */
export function WorkspaceSidebar<T extends string>({
  tabs,
  activeTab,
  demo,
  dark,
  menuOpen,
  menuCloseRef,
  onNavigate,
  onCloseMenu,
  onToggleTheme,
}: {
  tabs: readonly WorkspaceTab<T>[];
  activeTab: T;
  demo: boolean;
  dark: boolean;
  menuOpen: boolean;
  menuCloseRef: RefObject<HTMLButtonElement | null>;
  onNavigate: (destination: T | null) => void;
  onCloseMenu: () => void;
  onToggleTheme: () => void;
}) {
  return (
    <aside
      className={menuOpen ? 'sidebar open' : 'sidebar'}
      onKeyDown={event => {
        if (menuOpen && event.key === 'Escape') onCloseMenu();
      }}
    >
      <div className="sidebar-brand">
        <button className="plain" onClick={() => onNavigate(null)} aria-label="AIRWISE AI home">
          <Brand />
        </button>
        <button
          className="icon-button mobile-only"
          aria-label="Close menu"
          ref={menuCloseRef}
          onClick={onCloseMenu}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <nav id="workspace-navigation" aria-label="Dashboard navigation">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            aria-current={activeTab === id ? 'page' : undefined}
            className={activeTab === id ? 'nav-item active' : 'nav-item'}
            onClick={() => onNavigate(id)}
          >
            <Icon size={19} aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <span className="status-dot" />
        <span>{demo ? 'Demo workspace' : 'Local workspace'}</span>
        <button
          className="icon-button"
          onClick={onToggleTheme}
          aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {dark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
        </button>
      </div>
    </aside>
  );
}

/**
 * Sticky workspace header with mobile drawer toggle, active view breadcrumb, and location badge.
 */
export function WorkspaceTopbar({
  tabLabel,
  locationName,
  menuOpen,
  menuToggleRef,
  onOpenMenu,
  onSelectLocation,
}: {
  tabLabel: string;
  locationName: string;
  menuOpen: boolean;
  menuToggleRef: RefObject<HTMLButtonElement | null>;
  onOpenMenu: () => void;
  onSelectLocation: () => void;
}) {
  return (
    <header className="topbar">
      <div>
        <button
          className="icon-button mobile-only"
          aria-expanded={menuOpen}
          aria-controls="workspace-navigation"
          aria-label="Open menu"
          ref={menuToggleRef}
          onClick={onOpenMenu}
        >
          <Menu size={18} aria-hidden="true" />
        </button>
        <span className="breadcrumb">
          Workspace <ChevronRight size={14} aria-hidden="true" /> <b>{tabLabel}</b>
        </span>
      </div>
      <button className="btn secondary compact location-button" onClick={onSelectLocation}>
        <LocateFixed size={16} aria-hidden="true" /> <span>{locationName}</span>
      </button>
    </header>
  );
}
