import type { ReactNode } from 'react';
import { cx } from './cx';

export interface SegmentedItem<T extends string> {
  id: T;
  label: ReactNode;
  icon?: ReactNode;
  /** Optional count rendered after the label (e.g. search result totals). */
  count?: number;
  /** Short label for icon-only items. */
  ariaLabel?: string;
}

export interface SegmentedControlProps<T extends string> {
  items: SegmentedItem<NoInfer<T>>[];
  value: T;
  onChange: (value: NoInfer<T>) => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  /** `ink` for filter bars, `accent` for primary view switchers. */
  tone?: 'accent' | 'ink';
  /** Allow the group to wrap instead of scrolling horizontally. */
  wrap?: boolean;
  className?: string;
}

/**
 * The single segmented-control primitive. Every mutually exclusive button
 * group in the app (view mode, era, graph lens, archive filters, search type)
 * uses this so size, focus, pressed-state semantics and touch targets match.
 */
export function SegmentedControl<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  tone = 'ink',
  wrap = false,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cx(
        'flex items-center gap-0.5 border border-line bg-surface-folio p-0.5',
        wrap ? 'flex-wrap' : 'overflow-x-auto',
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            aria-label={item.ariaLabel}
            onClick={() => onChange(item.id)}
            className={cx(
              'flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap font-medium transition-colors active:translate-y-px',
              size === 'sm'
                ? 'min-h-[32px] px-2.5 text-xs'
                : 'min-h-[36px] px-3 text-xs max-md:min-h-[44px]',
              active
                ? tone === 'accent'
                  ? 'bg-accent text-on-accent'
                  : 'bg-ink text-on-ink'
                : 'text-ink-muted hover:text-ink',
            )}
          >
            {item.icon}
            {item.label}
            {item.count !== undefined && (
              <span className="font-mono-tabular text-[10px] opacity-70">
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
