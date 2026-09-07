import * as React from 'react';

/**
 * `variant` is REQUIRED and that is the entire point of this component: the
 * type system makes it impossible to ship a list whose empty case was never
 * designed. The four variants have different jobs — first-run teaches, no-
 * results gets you back to data fast, error offers a retry, forbidden explains
 * access. Never swap only the string between them.
 */
export type EmptyVariant = 'first-run' | 'no-results' | 'error' | 'forbidden';

export interface EmptyStateProps {
  variant: EmptyVariant;
  /** Sentence case, <= 6 words. Echo the query verbatim for 'no-results'. */
  title: string;
  /** 1-2 sentences, <= ~140 chars. Say what the screen is for, or what to do. */
  body: string;
  /** Filled button. 'no-results' should offer Clear filters; 'error' Retry. */
  action?: React.ReactNode;
  secondaryAction?: React.ReactNode;
  /** Tertiary "learn more" link. First-run only, as a rule. */
  learnMore?: React.ReactNode;
  /**
   * Illustration or icon, 56-96px. Only honored for 'first-run' — a full
   * illustration on a repeated "no matches" reads as melodrama.
   */
  illustration?: React.ReactNode;
  /** Render inside a table body spanning this many columns. */
  colSpan?: number;
  className?: string;
}

const ROLE: Record<EmptyVariant, 'status' | 'alert'> = {
  'first-run': 'status',
  'no-results': 'status',
  error: 'alert',
  forbidden: 'alert',
};

export function EmptyState(props: EmptyStateProps): React.ReactElement {
  const {
    variant,
    title,
    body,
    action,
    secondaryAction,
    learnMore,
    illustration,
    colSpan,
    className,
  } = props;

  const content = (
    <div
      className={['empty', className].filter(Boolean).join(' ')}
      data-variant={variant}
      role={ROLE[variant]}
      aria-live="polite"
    >
      {variant === 'first-run' && illustration && (
        <div className="empty__art" aria-hidden="true">
          {illustration}
        </div>
      )}
      <h2 className="empty__title">{title}</h2>
      <p className="empty__body">{body}</p>
      {(action || secondaryAction) && (
        <div className="empty__actions">
          {action}
          {secondaryAction}
        </div>
      )}
      {learnMore && <div className="empty__learn">{learnMore}</div>}
    </div>
  );

  if (typeof colSpan === 'number') {
    return (
      <tr className="empty__row">
        <td colSpan={colSpan}>{content}</td>
      </tr>
    );
  }
  return content;
}

export default EmptyState;
