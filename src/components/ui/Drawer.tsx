'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useI18n } from '../../i18n';
import { cx } from './cx';

export interface DrawerProps {
  id?: string;
  side?: 'left' | 'right';
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Replaces the standard title/subtitle header (the close button stays). */
  header?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  /** Extra classes for the panel (e.g. a narrower width). */
  className?: string;
  /** When this changes, the scrollable body returns to the top. */
  contentKey?: string | number;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * Registry of mounted drawers so stacked panels never run competing focus
 * traps: only the topmost drawer handles Tab/Escape and claims initial focus.
 */
const openDrawers: symbol[] = [];
let scrollLockCount = 0;
let previousBodyOverflow = '';

/**
 * Single accessible modal drawer used by every scholarly panel.
 * - Scrim + click-outside close
 * - aria-modal dialog with labelled heading
 * - Focus moves in on open, is trapped while open, and is restored on close
 * - Bottom sheet below `md`, side panel at `md` and above
 */
export function Drawer({
  id,
  side = 'left',
  title,
  subtitle,
  header,
  onClose,
  children,
  footer,
  className,
  contentKey,
}: DrawerProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();
  const { t } = useI18n();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const token = Symbol('drawer');
    openDrawers.push(token);
    const isTopmost = () => openDrawers[openDrawers.length - 1] === token;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    if (isTopmost()) closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isTopmost()) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.getClientRects().length > 0);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    if (scrollLockCount === 0) {
      previousBodyOverflow = document.body.style.overflow;
    }
    scrollLockCount += 1;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      const index = openDrawers.indexOf(token);
      if (index !== -1) openDrawers.splice(index, 1);
      scrollLockCount = Math.max(0, scrollLockCount - 1);
      if (scrollLockCount === 0) {
        document.body.style.overflow = previousBodyOverflow;
      }
      previouslyFocused?.focus?.();
    };
  }, []);

  // Following a link inside a folio swaps the content in place; return the
  // reader to the top instead of leaving them mid-article.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [contentKey]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-40">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="drawer-scrim absolute inset-0 bg-[var(--scrim-backdrop)]"
      />
      <aside
        id={id}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-side={side}
        className={cx(
          'drawer-panel absolute flex flex-col border-line bg-surface-elevated shadow-[var(--shadow-drawer)]',
          // Mobile: bottom sheet
          'inset-x-0 bottom-0 top-auto max-h-[85dvh] rounded-t-xl border-t',
          // Desktop: full-height side panel below the top bar
          'md:top-14 md:bottom-0 md:max-h-none md:rounded-none',
          side === 'left'
            ? 'md:left-0 md:right-auto md:border-r'
            : 'md:right-0 md:left-auto md:border-l',
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line bg-surface px-5 py-3.5">
          {header ? (
            <div id={titleId} className="min-w-0 flex-1">
              {header}
            </div>
          ) : (
            <div className="min-w-0">
              <h2
                id={titleId}
                className="font-display text-xl font-semibold text-ink"
              >
                {title}
              </h2>
              {subtitle && (
                <p className="text-xs text-ink-muted">{subtitle}</p>
              )}
            </div>
          )}
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t('common.closePanel')}
            className="flex h-11 w-11 shrink-0 items-center justify-center border border-line bg-surface-elevated text-ink transition-colors hover:border-accent active:translate-y-px"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div ref={scrollRef} className="archival-scroll flex-1 overflow-y-auto">{children}</div>
        {footer}
      </aside>
    </div>,
    document.body,
  );
}
