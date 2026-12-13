import { useMemo, useState } from 'react';
import { FLAGSHIP_POEMS, PLACE_MAP, POET_MAP } from '../data/corpus';
import { SANGAM_GAZETTEER } from '../data/gazetteer';
import {
  PURATHINAI_MATRIX,
  THINAI_ORDER,
  TOLKAPPIYAM_MATRIX,
} from '../data/tolkappiyamMatrix';
import type { CorpusDivision, ThinaiId } from '../data/types';
import { foldSearchTerm } from '../engine/bilingualSearch';
import { useI18n } from '../i18n';
import { ThinaiGlyph } from './ThinaiGlyph';
import { SegmentedControl } from './ui/SegmentedControl';

interface ArchiveTableViewProps {
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

export function ArchiveTableView({
  selectedNodeId,
  onSelectNode,
}: ArchiveTableViewProps) {
  const { t, tp, locale } = useI18n();
  const [tab, setTab] = useState<'poems' | 'places'>('poems');
  const [divisionFilter, setDivisionFilter] = useState<'all' | CorpusDivision>(
    'all',
  );
  const [thinaiFilter, setThinaiFilter] = useState<'all' | ThinaiId>('all');
  const [query, setQuery] = useState('');

  const poemHaystacks = useMemo(
    () =>
      FLAGSHIP_POEMS.map((p) => ({
        poem: p,
        hay: foldSearchTerm(
          `${p.work} ${p.poemNumber} ${p.title} ${p.titleTamil} ${p.moolam.join(' ')} ${POET_MAP[p.poetId]?.name ?? ''}`,
        ),
      })),
    [],
  );

  const placeHaystacks = useMemo(
    () =>
      SANGAM_GAZETTEER.map((pl) => ({
        place: pl,
        hay: foldSearchTerm(
          `${pl.label} ${pl.tamilName} ${pl.classicalNames} ${pl.dynasty} ${pl.archaeologyNote}`,
        ),
      })),
    [],
  );

  const filteredPoems = useMemo(() => {
    const q = foldSearchTerm(query.trim());
    const out = [];
    for (const entry of poemHaystacks) {
      const p = entry.poem;
      if (divisionFilter !== 'all' && p.corpusDivision !== divisionFilter) {
        continue;
      }
      if (thinaiFilter !== 'all' && p.thinai !== thinaiFilter) continue;
      if (!q || entry.hay.includes(q)) out.push(p);
    }
    return out;
  }, [poemHaystacks, divisionFilter, thinaiFilter, query]);

  const filteredPlaces = useMemo(() => {
    const q = foldSearchTerm(query.trim());
    const out = [];
    for (const entry of placeHaystacks) {
      const pl = entry.place;
      if (thinaiFilter !== 'all' && pl.thinai !== thinaiFilter) continue;
      if (!q || entry.hay.includes(q)) out.push(pl);
    }
    return out;
  }, [placeHaystacks, thinaiFilter, query]);

  const rowCount = tab === 'poems' ? filteredPoems.length : filteredPlaces.length;

  return (
    <section
      aria-label={t('table.title')}
      className="flex h-full w-full flex-col bg-surface px-4 pb-24 pt-6 md:px-10"
    >
      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
          <div>
            <h1 className="font-display text-3xl font-semibold text-ink">
              {t('table.title')}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              {t('table.subtitle')}
            </p>
          </div>

          <SegmentedControl
            ariaLabel={t('table.dataset')}
            value={tab}
            onChange={setTab}
            tone="accent"
            items={[
              { id: 'poems', label: tp('table.tabPoems', FLAGSHIP_POEMS.length) },
              {
                id: 'places',
                label: t('table.tabPlaces', {
                  count: SANGAM_GAZETTEER.length,
                }),
              },
            ]}
          />
        </div>

        {/* Filter Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {tab === 'poems' && (
              <SegmentedControl
                ariaLabel={t('table.filterDivision')}
                value={divisionFilter}
                onChange={setDivisionFilter}
                size="sm"
                items={[
                  { id: 'all', label: t('common.all') },
                  { id: 'akam', label: 'Akam' },
                  { id: 'puram', label: 'Puram' },
                ]}
              />
            )}

            <SegmentedControl
              ariaLabel={t('table.filterThinai')}
              value={thinaiFilter}
              onChange={setThinaiFilter}
              size="sm"
              wrap
              items={[
                { id: 'all', label: t('table.allThinai') },
                ...THINAI_ORDER.map((tId) => ({
                  id: tId,
                  label:
                    locale === 'ta'
                      ? TOLKAPPIYAM_MATRIX[tId].tamilName
                      : TOLKAPPIYAM_MATRIX[tId].name,
                  icon: <ThinaiGlyph thinai={tId} size={11} />,
                })),
              ]}
            />
          </div>

          <div className="w-full sm:w-64">
            <label htmlFor="archive-filter-input" className="sr-only">
              {t('table.filterLabel')}
            </label>
            <input
              id="archive-filter-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('table.filterPlaceholder')}
              className="min-h-[44px] w-full border border-line-strong bg-surface-elevated px-3 text-xs text-ink transition-colors focus:border-accent sm:min-h-[38px]"
            />
          </div>
        </div>

        <p aria-live="polite" className="mt-3 text-xs text-ink-muted">
          {tp(
            tab === 'poems' ? 'table.showingPoems' : 'table.showingPlaces',
            rowCount,
          )}
          {query.trim()
            ? ` ${t('table.matching', { query: query.trim() })}`
            : ''}
        </p>

        {/* Scroll-contained table area with a sticky header */}
        <div className="mt-2 min-h-0 flex-1 overflow-auto border border-line bg-surface-elevated">
          {tab === 'poems' ? (
            <table className="w-full border-collapse text-left text-xs">
              <caption className="sr-only">
                Flagship Sangam poems with anthology, verse, division, poet,
                attested place, subtext, and license.
              </caption>
              <thead className="sticky top-0 z-10 bg-surface-folio text-ink-muted shadow-[0_1px_0_0_var(--color-line)]">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">{t('table.colAnthology')}</th>
                  <th scope="col" className="px-4 py-3 font-semibold">{t('table.colDivision')}</th>
                  <th scope="col" className="hidden px-4 py-3 font-semibold sm:table-cell">{t('table.colPoet')}</th>
                  <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">{t('table.colPlace')}</th>
                  <th scope="col" className="hidden px-4 py-3 font-semibold lg:table-cell">{t('table.colSubtext')}</th>
                  <th scope="col" className="hidden px-4 py-3 font-semibold lg:table-cell">{t('table.colLicense')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider">
                {filteredPoems.map((poem) => {
                  const isSelected = selectedNodeId === poem.id;
                  return (
                    <tr
                      key={poem.id}
                      className={
                        isSelected
                          ? 'cv-row bg-surface-folio'
                          : 'cv-row transition-colors hover:bg-surface'
                      }
                    >
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onSelectNode(poem.id)}
                          className="text-left font-medium text-ink transition-colors hover:text-accent"
                        >
                          <span className="block">
                            {poem.work} {poem.poemNumber} — {poem.title}
                          </span>
                          <span lang="ta" className="font-tamil-serif mt-0.5 block text-xs text-accent">
                            {poem.titleTamil}
                          </span>
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <ThinaiGlyph
                            thinai={
                              poem.corpusDivision === 'puram'
                                ? 'puram'
                                : poem.thinai
                            }
                            size={12}
                          />
                          <span className="font-medium text-ink">
                            {TOLKAPPIYAM_MATRIX[poem.thinai].name}
                          </span>
                          {poem.purathinai && (
                            <span className="text-ink-muted">
                              · {PURATHINAI_MATRIX[poem.purathinai].name}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="hidden px-4 py-3 text-ink sm:table-cell">
                        {POET_MAP[poem.poetId]?.name ?? t('table.unknown')}
                      </td>
                      <td className="hidden px-4 py-3 text-ink-muted md:table-cell">
                        {poem.attestedPlaces.length > 0
                          ? poem.attestedPlaces
                              .map((pid) => PLACE_MAP[pid]?.label.split(' (')[0])
                              .join(', ')
                          : t('table.unattestedArchetypal')}
                      </td>
                      <td className="hidden px-4 py-3 text-ink-muted lg:table-cell">
                        {poem.ullurai
                          ? 'Uḷḷuṟai'
                          : poem.iraicchi
                            ? 'Iṟaicchi'
                            : t('table.direct')}
                      </td>
                      <td className="hidden px-4 py-3 font-mono-tabular text-xs text-ink-muted lg:table-cell">
                        {t('table.licenseValue')}
                      </td>
                    </tr>
                  );
                })}
                {filteredPoems.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-xs text-ink-muted"
                    >
                      {t('table.noPoems')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full border-collapse text-left text-xs">
              <caption className="sr-only">
                Verified Sangam gazetteer sites with dynasty, Tiṇai,
                coordinates, elevation, and certainty.
              </caption>
              <thead className="sticky top-0 z-10 bg-surface-folio text-ink-muted shadow-[0_1px_0_0_var(--color-line)]">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">{t('table.colSite')}</th>
                  <th scope="col" className="px-4 py-3 font-semibold">{t('table.colDynasty')}</th>
                  <th scope="col" className="px-4 py-3 font-semibold">{t('table.colCoords')}</th>
                  <th scope="col" className="hidden px-4 py-3 font-semibold sm:table-cell">{t('table.colElevation')}</th>
                  <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">{t('table.colCertainty')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider">
                {filteredPlaces.map((pl) => (
                  <tr key={pl.id} className="cv-row transition-colors hover:bg-surface">
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onSelectNode(pl.id)}
                        className="text-left font-medium text-ink transition-colors hover:text-accent"
                      >
                        <span className="block">{pl.label}</span>
                        <span lang="ta" className="font-tamil-serif mt-0.5 block text-xs text-accent">
                          {pl.tamilName}
                        </span>
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <ThinaiGlyph thinai={pl.thinai} size={12} />
                        <span>{pl.dynasty}</span>
                        <span aria-hidden="true">·</span>
                        <span>{TOLKAPPIYAM_MATRIX[pl.thinai].name}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono-tabular text-ink">
                      {pl.coords[0].toFixed(4)}°N, {pl.coords[1].toFixed(4)}°E
                    </td>
                    <td className="hidden px-4 py-3 font-mono-tabular text-ink sm:table-cell">
                      {pl.elevationM} m
                    </td>
                    <td className="hidden px-4 py-3 capitalize text-ink-muted md:table-cell">
                      {pl.certainty}
                    </td>
                  </tr>
                ))}
                {filteredPlaces.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-xs text-ink-muted"
                    >
                      {t('table.noPlaces')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
