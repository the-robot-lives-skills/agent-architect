import * as React from 'react';

export type Status =
  | 'succeeded'
  | 'failed'
  | 'running'
  | 'pending'
  | 'degraded'
  | 'unknown';

const LABELS: Record<Status, string> = {
  succeeded: 'Succeeded',
  failed: 'Failed',
  running: 'Running',
  pending: 'Pending',
  degraded: 'Degraded',
  unknown: 'Unknown',
};

export interface StatusDotProps {
  status: Status;
  /** Override the default label — e.g. "Rolled back" for a `failed` dot. */
  label?: string;
  /** Render the label as visible text next to the dot instead of only for AT. */
  showLabel?: boolean;
  className?: string;
}

/**
 * Color is never the only encoding: the label is always in the DOM, either
 * visible or visually hidden. A grayscale screenshot must still parse.
 */
export function StatusDot({
  status,
  label,
  showLabel = false,
  className,
}: StatusDotProps): React.ReactElement {
  const text = label ?? LABELS[status];
  return (
    <span
      className={['status', className].filter(Boolean).join(' ')}
      data-status={status}
    >
      <span className="status__dot" aria-hidden="true" />
      <span className={showLabel ? 'status__label' : 'visually-hidden'}>
        {text}
      </span>
    </span>
  );
}

export default StatusDot;
