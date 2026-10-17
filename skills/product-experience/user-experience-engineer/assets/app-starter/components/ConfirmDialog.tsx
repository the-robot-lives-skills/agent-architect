import * as React from 'react';

/**
 * The copy formula is enforced by the API, not by convention. You cannot
 * render "Are you sure?" with this component: you must name the `object` and
 * state the `consequence`. `confirmText` adds type-to-confirm, which is for
 * irreversible actions with blast radius — not for every delete (an undo
 * window is better there).
 */
export interface ConfirmDialogProps {
  open: boolean;
  /** The thing being acted on, e.g. "api-gateway in production". */
  object: string;
  /** What will happen, in one or two sentences. Present tense, second person. */
  consequence: string;
  /** Verb phrase naming the outcome: "Roll back", "Delete 12 invoices". */
  confirmLabel: string;
  /** Prefix for the title, e.g. "Roll back" -> "Roll back api-gateway?" */
  actionVerb?: string;
  /** When present, the user must type this exact string to enable confirm. */
  confirmText?: string;
  tone?: 'danger' | 'default';
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export function ConfirmDialog({
  open,
  object,
  consequence,
  confirmLabel,
  actionVerb,
  confirmText,
  tone = 'danger',
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps): React.ReactElement | null {
  const dialogRef = React.useRef<HTMLDivElement | null>(null);
  const returnFocusRef = React.useRef<HTMLElement | null>(null);
  const [typed, setTyped] = React.useState('');
  const titleId = React.useId();
  const descId = React.useId();
  const inputId = React.useId();

  const armed = confirmText ? typed === confirmText : true;

  React.useEffect(() => {
    if (!open) return;
    setTyped('');
    returnFocusRef.current = document.activeElement as HTMLElement | null;

    // Lock scroll without a layout shift: pad by the width the bar occupied.
    const { body, documentElement: html } = document;
    const gutter = window.innerWidth - html.clientWidth;
    const prevOverflow = body.style.overflow;
    const prevPad = body.style.paddingRight;
    body.style.overflow = 'hidden';
    if (gutter > 0) body.style.paddingRight = `${gutter}px`;

    // Initial focus: the type-to-confirm field if there is one, else Cancel.
    const node = dialogRef.current;
    const initial =
      node?.querySelector<HTMLElement>('[data-autofocus]') ??
      node?.querySelector<HTMLElement>(FOCUSABLE) ??
      null;
    initial?.focus();

    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPad;
      returnFocusRef.current?.focus();
    };
  }, [open]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onCancel();
      return;
    }
    if (event.key !== 'Tab') return;
    const node = dialogRef.current;
    if (!node) return;
    const items = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !node.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!open) return null;

  const title = `${actionVerb ?? confirmLabel} ${object}?`;

  return (
    <div className="scrim" onMouseDown={onCancel}>
      <div
        ref={dialogRef}
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        data-tone={tone}
        onKeyDown={onKeyDown}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2 className="dialog__title" id={titleId}>
          {title}
        </h2>
        <p className="dialog__body" id={descId}>
          {consequence}
        </p>

        {confirmText && (
          <div className="dialog__field">
            <label className="dialog__label" htmlFor={inputId}>
              Type <strong>{confirmText}</strong> to confirm
            </label>
            <input
              id={inputId}
              className="input"
              data-autofocus
              value={typed}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => setTyped(e.target.value)}
            />
          </div>
        )}

        <div className="dialog__actions">
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className={tone === 'danger' ? 'btn btn--danger' : 'btn btn--primary'}
            disabled={!armed || busy}
            onClick={onConfirm}
          >
            {busy ? `${confirmLabel}…` : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
