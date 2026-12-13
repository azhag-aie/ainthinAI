import { memo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Compass,
  Minus,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { SIRUPOLUTHU_MATRIX, TOLKAPPIYAM_MATRIX } from '../data/tolkappiyamMatrix';
import type { GraphLens, SirupoluthuId, ViewMode } from '../data/types';
import { prefetchTable } from '../engine/prefetch';
import type { ExplorerActions, ExplorerState } from '../hooks/useExplorerState';
import { useI18n } from '../i18n';
import { ThinaiGlyph } from './ThinaiGlyph';
import { TamilText } from './TamilText';
import { IconButton } from './ui/IconButton';
import { SegmentedControl } from './ui/SegmentedControl';
import { Select } from './ui/Select';

interface BottomDockProps {
  explorer: ExplorerState;
  actions: ExplorerActions;
  hasLeftDrawer: boolean;
  hasRightDrawer: boolean;
  onPan: (dx: number, dz: number) => void;
  onZoom: (delta: number) => void;
  onCyclePoem: (dir: 1 | -1) => void;
  onResetView: () => void;
}

export const BottomDock = memo(function BottomDock({
  explorer,
  actions,
  hasLeftDrawer,
  hasRightDrawer,
  onPan,
  onZoom,
  onCyclePoem,
  onResetView,
}: BottomDockProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const { t, locale } = useI18n();

  const sirupoluthuOptions: { id: SirupoluthuId | 'auto'; label: string }[] = [
    { id: 'auto', label: t('common.auto') },
    { id: 'vaikarai', label: 'Vaikaṟai' },
    { id: 'kalai', label: 'Kālai' },
    { id: 'nanpakal', label: 'Naṇpakal' },
    { id: 'erpadu', label: 'Eṟpāṭu' },
    { id: 'malai', label: 'Mālai' },
    { id: 'yamam', label: 'Yāmam' },
  ];
  const viewOptions: { id: ViewMode; label: string }[] = [
    { id: 'map', label: t('dock.viewMap') },
    { id: 'graph', label: t('dock.viewGraph') },
    { id: 'table', label: t('dock.viewTable') },
  ];
  const handleViewSwitch = (nextView: ViewMode) => {
    if (nextView === 'table') prefetchTable();
    actions.setView(nextView);
  };
  const lensOptions: { id: GraphLens; label: string }[] = [
    { id: 'literal', label: t('dock.lensLiteral') },
    { id: 'ullurai', label: t('dock.lensUllurai') },
    { id: 'iraicchi', label: t('dock.lensIraicchi') },
    { id: 'resonance', label: t('dock.lensResonance') },
  ];
  const thinaiInfo = TOLKAPPIYAM_MATRIX[explorer.activeThinai];
  const activeTimeLabel =
    explorer.timeOverride === 'auto'
      ? thinaiInfo.sirupoluthuLabel
      : `${SIRUPOLUTHU_MATRIX[explorer.timeOverride].label} (${SIRUPOLUTHU_MATRIX[explorer.timeOverride].hours})`;

  const anyDrawerOpen = hasLeftDrawer || hasRightDrawer;
  const positionClass = [
    'pointer-events-none fixed bottom-2.5 z-20 flex-col items-center px-3 md:bottom-3',
    anyDrawerOpen ? 'hidden md:flex' : 'flex',
    hasLeftDrawer ? 'left-0 md:left-[var(--drawer-left-width)]' : 'left-0',
    hasRightDrawer ? 'right-0 md:right-[var(--drawer-right-width)]' : 'right-0',
  ].join(' ');

  const showsCamera = explorer.viewMode !== 'table';

  return (
    <div className={positionClass}>
      {/* Collapse / Expand Zenith Mode Toggle */}
      <button
        type="button"
        onClick={actions.toggleDock}
        aria-expanded={!explorer.dockCollapsed}
        aria-label={explorer.dockCollapsed ? t('dock.showControls') : t('dock.hideControls')}
        className="pointer-events-auto mb-1 flex min-h-[44px] items-center gap-1.5 border border-line-strong bg-surface-elevated px-2.5 py-0.5 text-xs font-medium text-ink shadow-[var(--shadow-card)] transition-colors hover:border-accent hover:text-accent active:translate-y-px md:min-h-[28px]"
      >
        {explorer.dockCollapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('dock.showControls')}</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('dock.hideControls')}</span>
          </>
        )}
      </button>

      {/* Main Dock Panel — opaque archival parchment (no backdrop-filter over WebGL) */}
      {!explorer.dockCollapsed && (
        <div
          role="region"
          aria-label={t('dock.controls')}
          className="pointer-events-auto w-full max-w-[1060px] border border-line-strong bg-surface-elevated px-2.5 py-2 shadow-[var(--shadow-card)] md:px-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Always-visible primary controls */}
            <div
              onPointerEnter={prefetchTable}
              onFocus={prefetchTable}
              className="contents"
            >
              <SegmentedControl
                ariaLabel={t('dock.viewMode')}
                value={explorer.viewMode}
                onChange={handleViewSwitch}
                tone="accent"
                items={viewOptions}
              />
            </div>

            {explorer.viewMode === 'map' && (
              <SegmentedControl
                ariaLabel={t('dock.era')}
                value={explorer.era}
                onChange={actions.setEra}
                size="sm"
                items={[
                  { id: 'early-sangam', label: t('dock.eraEarly') },
                  { id: 'modern', label: t('dock.eraModern') },
                ]}
              />
            )}

            {explorer.viewMode === 'graph' && (
              <SegmentedControl
                ariaLabel={t('dock.lens')}
                value={explorer.lens}
                onChange={actions.setLens}
                size="sm"
                wrap
                items={lensOptions}
              />
            )}

            {showsCamera && (
              <button
                type="button"
                onClick={() => setShowAdvanced((value) => !value)}
                aria-expanded={showAdvanced}
                className="flex min-h-[44px] items-center gap-1.5 border border-line bg-surface px-2.5 text-xs font-medium text-ink-muted transition-colors hover:border-accent hover:text-ink active:translate-y-px md:min-h-[36px]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showAdvanced ? t('dock.fewerControls') : t('dock.moreControls')}</span>
              </button>
            )}
          </div>

          {/* Secondary controls, revealed on demand (Hick's Law) */}
          {showsCamera && showAdvanced && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-divider pt-2">
              <Select
                id="sirupoluthu-select"
                label={t('dock.timeOfDay')}
                hideLabel
                value={explorer.timeOverride}
                onChange={(value) =>
                  actions.setTime(value as SirupoluthuId | 'auto')
                }
                options={sirupoluthuOptions.map((option) => ({
                  value: option.id,
                  label: option.label,
                }))}
                className="w-auto"
              />

              <div
                role="group"
                aria-label={t('dock.cameraNav')}
                className="flex flex-wrap items-center gap-1"
              >
                <IconButton
                  label={t('dock.panWest')}
                  onClick={() => onPan(-1, 0)}
                  icon={<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />}
                />
                <IconButton
                  label={t('dock.panNorth')}
                  onClick={() => onPan(0, -1)}
                  icon={<ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />}
                />
                <IconButton
                  label={t('dock.panSouth')}
                  onClick={() => onPan(0, 1)}
                  icon={<ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />}
                />
                <IconButton
                  label={t('dock.panEast')}
                  onClick={() => onPan(1, 0)}
                  icon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                />
                <IconButton
                  label={t('dock.zoomIn')}
                  onClick={() => onZoom(-1)}
                  icon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                />
                <IconButton
                  label={t('dock.zoomOut')}
                  onClick={() => onZoom(1)}
                  icon={<Minus className="h-3.5 w-3.5" aria-hidden="true" />}
                />
                <button
                  type="button"
                  onClick={() => onCyclePoem(-1)}
                  aria-label={t('dock.previousPoem')}
                  className="flex min-h-[44px] items-center gap-1 border border-line bg-surface px-2 text-xs font-medium text-ink transition-colors hover:border-accent active:translate-y-px md:min-h-[32px]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{t('dock.previousPoem')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCyclePoem(1)}
                  aria-label={t('dock.nextPoem')}
                  className="flex min-h-[44px] items-center gap-1 border border-line bg-surface px-2 text-xs font-medium text-ink transition-colors hover:border-accent active:translate-y-px md:min-h-[32px]"
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{t('dock.nextPoem')}</span>
                </button>
                <IconButton
                  label={t('dock.resetCamera')}
                  onClick={onResetView}
                  icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                />
              </div>
            </div>
          )}

          {/* Quiet Unboxed Editorial Metadata Strip (Zero Pills) */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-divider pt-1.5 text-xs text-ink-muted">
            <div className="flex flex-wrap items-center gap-2">
              <ThinaiGlyph thinai={explorer.activeThinai} size={12} />
              <span className="font-medium text-ink">
                {locale === 'ta' ? (
                  <>
                    <TamilText>{thinaiInfo.tamilName}</TamilText> ({thinaiInfo.name})
                  </>
                ) : (
                  <>
                    {thinaiInfo.name} (<TamilText>{thinaiInfo.tamilName}</TamilText>)
                  </>
                )}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{activeTimeLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{t('dock.uriporul')}: {thinaiInfo.uriporul}</span>
            </div>
            <div className="hidden text-xs text-ink-muted md:block">
              {explorer.viewMode === 'map'
                ? explorer.era === 'early-sangam'
                  ? t('dock.summaryEarly')
                  : t('dock.summaryModern')
                : explorer.viewMode === 'graph'
                  ? t('dock.summaryGraph', {
                      lens:
                        lensOptions.find((option) => option.id === explorer.lens)
                          ?.label ?? explorer.lens,
                    })
                  : t('dock.summaryTable')}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
