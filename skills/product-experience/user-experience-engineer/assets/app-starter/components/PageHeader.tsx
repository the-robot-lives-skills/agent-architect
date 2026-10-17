import * as React from 'react';
import { StatusDot, type Status } from './StatusDot';

export interface Crumb {
  label: string;
  href?: string;
}

export interface HeaderTab {
  id: string;
  label: string;
  /** Optional count rendered as muted trailing text, e.g. "Events 12". */
  count?: number;
}

export interface PageHeaderProps {
  /** Last crumb is the current page and is not a link. */
  breadcrumb: Crumb[];
  title: string;
  status?: Status;
  statusLabel?: string;
  /** Small facts under the title: sha, author, timestamps, environment. */
  meta?: React.ReactNode[];
  /** Exactly one filled button per view (playbook §7.2). */
  primaryAction?: React.ReactNode;
  /** Everything else — render a menu trigger here, not a row of buttons. */
  overflow?: React.ReactNode;
  tabs?: HeaderTab[];
  activeTab?: string;
  onTabChange?: (id: string) => void;
}

/**
 * One header shape, reused verbatim on every record page. Users learn the
 * layout once and it holds across object types.
 */
export function PageHeader({
  breadcrumb,
  title,
  status,
  statusLabel,
  meta,
  primaryAction,
  overflow,
  tabs,
  activeTab,
  onTabChange,
}: PageHeaderProps): React.ReactElement {
  return (
    <header className="pageheader">
      {breadcrumb.length > 0 && (
        <nav className="pageheader__crumbs" aria-label="Breadcrumb">
          <ol>
            {breadcrumb.map((crumb, i) => {
              const isLast = i === breadcrumb.length - 1;
              return (
                <li key={`${crumb.label}-${i}`}>
                  {crumb.href && !isLast ? (
                    <a href={crumb.href}>{crumb.label}</a>
                  ) : (
                    <span aria-current={isLast ? 'page' : undefined}>
                      {crumb.label}
                    </span>
                  )}
                  {!isLast && (
                    <span className="pageheader__sep" aria-hidden="true">
                      /
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      <div className="pageheader__row">
        <h1 className="pageheader__title">
          {status && (
            <StatusDot status={status} label={statusLabel} showLabel={false} />
          )}
          <span className="pageheader__titletext">{title}</span>
        </h1>
        <div className="pageheader__actions">
          {overflow}
          {primaryAction}
        </div>
      </div>

      {meta && meta.length > 0 && (
        <div className="pageheader__meta">
          {meta.map((item, i) => (
            <React.Fragment key={i}>
              {i > 0 && (
                <span className="pageheader__dot" aria-hidden="true">
                  ·
                </span>
              )}
              <span>{item}</span>
            </React.Fragment>
          ))}
        </div>
      )}

      {tabs && tabs.length > 0 && (
        <div className="pageheader__tabs" role="tablist" aria-label={title}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={tab.id === activeTab}
              aria-controls={`panel-${tab.id}`}
              tabIndex={tab.id === activeTab ? 0 : -1}
              className="pageheader__tab"
              onClick={() => onTabChange?.(tab.id)}
            >
              {tab.label}
              {typeof tab.count === 'number' && (
                <span className="pageheader__tabcount tabular">{tab.count}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}

export default PageHeader;
