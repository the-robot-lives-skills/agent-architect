import * as React from 'react';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  /** 16px icon node. Required: the icon rail has nothing else to show. */
  icon: React.ReactNode;
}

export interface AppShellProps {
  /** 24-32px, once, top-left. Not the loudest thing on the page. */
  logo: React.ReactNode;
  nav: NavItem[];
  activeNavId: string;
  /** Search, environment switcher, account menu. */
  topBar?: React.ReactNode;
  /** Environment / impersonation banner, above everything. */
  banner?: React.ReactNode;
  children: React.ReactNode;
  storageKey?: string;
}

const readCollapsed = (key: string): boolean => {
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
};

/**
 * Sidebar 240px, collapsing to a 56px icon rail with the state persisted.
 * Exactly one scroll container (`.shell__main`) so the page never shows two
 * scrollbars; the chrome stays under 25% of a 1440x900 viewport.
 */
export function AppShell({
  logo,
  nav,
  activeNavId,
  topBar,
  banner,
  children,
  storageKey = 'app.sidebar.collapsed',
}: AppShellProps): React.ReactElement {
  const [collapsed, setCollapsed] = React.useState(false);

  React.useEffect(() => {
    setCollapsed(readCollapsed(storageKey));
  }, [storageKey]);

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(storageKey, next ? '1' : '0');
      } catch {
        /* private mode: collapse still works, it just will not persist */
      }
      return next;
    });
  };

  return (
    <div className="shell" data-collapsed={collapsed ? 'true' : 'false'}>
      {banner && <div className="shell__banner">{banner}</div>}

      <aside className="shell__sidebar">
        <div className="shell__brand">{logo}</div>
        <nav className="shell__nav" aria-label="Primary">
          <ul>
            {nav.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  className="shell__navlink"
                  aria-current={item.id === activeNavId ? 'page' : undefined}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="shell__navicon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="shell__navlabel">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          className="shell__collapse"
          aria-expanded={!collapsed}
          onClick={toggle}
        >
          <span aria-hidden="true">{collapsed ? '»' : '«'}</span>
          <span className="visually-hidden">
            {collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          </span>
        </button>
      </aside>

      <header className="shell__topbar">{topBar}</header>

      <main className="shell__main" id="main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}

export default AppShell;
