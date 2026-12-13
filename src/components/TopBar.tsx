import { memo } from 'react';
import {
  BarChart3,
  BookOpen,
  Search,
  Settings,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import type { DrawerMode } from '../data/types';
import { prefetchDrawer, prefetchVerse } from '../engine/prefetch';
import { useI18n } from '../i18n';
import { LanguageSwitcher } from './ui/LanguageSwitcher';
import { ThemeSwitcher } from './ui/ThemeSwitcher';

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim() ?? '';
const basePath =
  !rawBasePath || rawBasePath === '/'
    ? ''
    : `/${rawBasePath.replace(/^\/+|\/+$/g, '')}`;

interface TopBarProps {
  activeDrawer: DrawerMode;
  onToggleDrawer: (drawer: DrawerMode) => void;
  onOpenFeaturedVerse: () => void;
  audioPlaying: boolean;
}

/**
 * Strict 3-zone Top Bar Contract:
 * [Single-element Brand Wordmark] — [concise nav links] — [1 primary action]
 */
export const TopBar = memo(function TopBar({
  activeDrawer,
  onToggleDrawer,
  onOpenFeaturedVerse,
  audioPlaying,
}: TopBarProps) {
  const { t } = useI18n();

  const navItems: {
    id: DrawerMode;
    label: string;
    Icon: typeof Search;
  }[] = [
    { id: 'search', label: t('nav.search'), Icon: Search },
    { id: 'linter', label: t('nav.linter'), Icon: ShieldCheck },
    { id: 'analytics', label: t('nav.analytics'), Icon: BarChart3 },
    {
      id: 'audio',
      label: audioPlaying ? t('nav.audioOn') : t('nav.audio'),
      Icon: Volume2,
    },
    { id: 'settings', label: t('nav.settings'), Icon: Settings },
  ];

  return (
    <header className="relative z-30 flex h-14 w-full shrink-0 items-center justify-between gap-2 border-b border-line bg-surface px-3 sm:gap-4 sm:px-4 md:gap-8 md:px-6">
      {/* Zone 1: Single-element Brand Wordmark */}
      <a
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          onToggleDrawer('none');
        }}
        className="font-display flex shrink-0 items-center gap-2 whitespace-nowrap text-base font-semibold tracking-tight text-ink min-[360px]:text-lg sm:text-2xl"
      >
        <img
          src={`${basePath}/logo.svg`}
          alt=""
          width={28}
          height={28}
          aria-hidden="true"
          className="h-7 w-7 rounded-sm object-cover"
        />
        <span>Ainthinai</span>
      </a>

      {/* Zone 2: Concise navigation links (icon-compact on <640px) */}
      <nav
        aria-label={t('nav.tools')}
        className="flex min-w-0 items-center gap-0.5 sm:gap-4 md:gap-6"
      >
        {navItems.map(({ id, label, Icon }) => {
          const isActive = activeDrawer === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onToggleDrawer(isActive ? 'none' : id)}
              onPointerEnter={() => prefetchDrawer(id)}
              onFocus={() => prefetchDrawer(id)}
              aria-expanded={isActive}
              aria-controls={`drawer-${id}`}
              aria-label={label}
              className={`flex min-h-[44px] min-w-[36px] shrink-0 items-center justify-center whitespace-nowrap border-b-2 px-1 text-xs font-medium transition-colors active:translate-y-px min-[360px]:min-w-[44px] sm:min-h-[40px] sm:min-w-0 sm:px-0 md:text-sm ${
                isActive
                  ? 'border-accent text-accent'
                  : 'border-transparent text-ink-muted hover:border-line-strong hover:text-ink'
              }`}
            >
              <Icon className="h-4 w-4 sm:hidden" aria-hidden="true" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Primary action + compact theme/language controls on wide screens */}
      <div className="flex shrink-0 items-center gap-2">
        <div className="hidden sm:block">
          <ThemeSwitcher compact />
        </div>
        <div className="hidden lg:block">
          <LanguageSwitcher compact />
        </div>
        <button
          type="button"
          onClick={onOpenFeaturedVerse}
          onPointerEnter={prefetchVerse}
          onFocus={prefetchVerse}
          aria-label={t('nav.readFeatured')}
          className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center whitespace-nowrap bg-accent px-2.5 py-1.5 text-xs font-medium text-on-accent transition-colors hover:bg-accent-hover active:translate-y-px sm:min-h-[40px] sm:min-w-0 sm:px-4 sm:py-2"
        >
          <BookOpen className="h-4 w-4 sm:hidden" aria-hidden="true" />
          <span className="hidden sm:inline">{t('nav.readFolio')}</span>
        </button>
      </div>
    </header>
  );
});
