import { MapPin, Network } from 'lucide-react';
import {
  KARU_MAP,
  PATRON_MAP,
  PLACE_MAP,
  POEM_MAP,
  POEMS_BY_KARU,
  POEMS_BY_PATRON,
  POEMS_BY_PLACE,
  POEMS_BY_POET,
  POEMS_BY_THINAI,
  POET_MAP,
} from '../data/corpus';
import {
  PURATHINAI_MATRIX,
  TOLKAPPIYAM_MATRIX,
} from '../data/tolkappiyamMatrix';
import type {
  GraphLens,
  LintDiagnostic,
  ThinaiId,
  ViewMode,
} from '../data/types';
import { useI18n } from '../i18n';
import { TamilText } from './TamilText';
import { ThinaiGlyph } from './ThinaiGlyph';
import { Drawer } from './ui/Drawer';
import { EntityLinkList } from './ui/EntityLinkList';
import { PoemFolioBody } from './verse/PoemFolio';

interface VerseDrawerProps {
  selectedNodeId: string | null;
  onClose: () => void;
  onSelectNode: (nodeId: string) => void;
  onFocusInView: (view: ViewMode, nodeId: string) => void;
  onChangeLens: (lens: GraphLens) => void;
  lintByPoem: Record<string, LintDiagnostic[]>;
}

export function VerseDrawer({
  selectedNodeId,
  onClose,
  onSelectNode,
  onFocusInView,
  onChangeLens,
  lintByPoem,
}: VerseDrawerProps) {
  const { t } = useI18n();
  if (!selectedNodeId) return null;

  const poem = POEM_MAP[selectedNodeId];
  const place = PLACE_MAP[selectedNodeId];
  const karu = KARU_MAP[selectedNodeId];
  const poet = POET_MAP[selectedNodeId];
  const patron = PATRON_MAP[selectedNodeId];
  const thinaiKey = selectedNodeId.startsWith('thinai-')
    ? (selectedNodeId.replace('thinai-', '') as ThinaiId)
    : null;
  const thinaiEntry = thinaiKey ? TOLKAPPIYAM_MATRIX[thinaiKey] : null;

  if (!poem && !place && !karu && !poet && !patron && !thinaiEntry) return null;

  const placePoems = place ? (POEMS_BY_PLACE[place.id] ?? []) : [];
  const karuPoems = karu ? (POEMS_BY_KARU[karu.id] ?? []) : [];
  const kinPoems = poet
    ? (POEMS_BY_POET[poet.id] ?? [])
    : patron
      ? (POEMS_BY_PATRON[patron.id] ?? [])
      : [];
  const thinaiPoems = thinaiEntry ? (POEMS_BY_THINAI[thinaiEntry.id] ?? []) : [];

  return (
    <Drawer
      id="drawer-verse"
      side="right"
      contentKey={selectedNodeId}
      header={
        <div className="min-w-0">
          {poem && (
            <>
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                <ThinaiGlyph
                  thinai={poem.corpusDivision === 'puram' ? 'puram' : poem.thinai}
                  size={13}
                />
                <span>{poem.corpusDivision === 'puram' ? 'Puram' : 'Akam'}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {poem.work} {poem.poemNumber}
                </span>
                <span aria-hidden="true">·</span>
                <span>{TOLKAPPIYAM_MATRIX[poem.thinai].name}</span>
                {poem.purathinai && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{PURATHINAI_MATRIX[poem.purathinai].name}</span>
                  </>
                )}
              </div>
              <h2 className="font-display mt-1 text-2xl font-semibold leading-tight text-ink">
                {poem.title}
              </h2>
              <p lang="ta" className="font-tamil-serif mt-0.5 text-sm text-accent">
                {poem.titleTamil}
              </p>
            </>
          )}

          {place && (
            <>
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                <ThinaiGlyph thinai={place.thinai} size={13} />
                <span>LPF v1.3 Place Record</span>
                <span aria-hidden="true">·</span>
                <span>{place.dynasty}</span>
                <span aria-hidden="true">·</span>
                <span>Certainty: {place.certainty}</span>
              </div>
              <h2 className="font-display mt-1 text-2xl font-semibold leading-tight text-ink">
                {place.label}
              </h2>
              <p lang="ta" className="font-tamil-serif mt-0.5 text-sm text-accent">
                {place.tamilName}
              </p>
            </>
          )}

          {karu && (
            <>
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <ThinaiGlyph thinai={karu.canonicalThinai} size={13} />
                <span>Karupporuḷ · {karu.category}</span>
                <span aria-hidden="true">·</span>
                <span>{TOLKAPPIYAM_MATRIX[karu.canonicalThinai].name}</span>
              </div>
              <h2 className="font-display mt-1 text-2xl font-semibold text-ink">
                {karu.label}
              </h2>
              <p lang="ta" className="font-tamil-serif mt-0.5 text-sm text-accent">
                {karu.tamilName}
              </p>
            </>
          )}

          {poet && (
            <>
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <ThinaiGlyph thinai="puram" size={13} />
                <span>Sangam Poet</span>
                <span aria-hidden="true">·</span>
                <span>{poet.era}</span>
              </div>
              <h2 className="font-display mt-1 text-2xl font-semibold text-ink">
                {poet.name}
              </h2>
              <p lang="ta" className="font-tamil-serif mt-0.5 text-sm text-accent">
                {poet.tamilName}
              </p>
            </>
          )}

          {patron && (
            <>
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <ThinaiGlyph thinai="puram" size={13} />
                <span>Royal Patron</span>
                <span aria-hidden="true">·</span>
                <span>{patron.dynasty}</span>
              </div>
              <h2 className="font-display mt-1 text-2xl font-semibold text-ink">
                {patron.name}
              </h2>
              <p lang="ta" className="font-tamil-serif mt-0.5 text-sm text-accent">
                {patron.tamilName}
              </p>
            </>
          )}

          {thinaiEntry && (
            <>
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <ThinaiGlyph thinai={thinaiEntry.id} size={13} />
                <span>Canonical Ainthiṇai Landscape</span>
                <span aria-hidden="true">·</span>
                <span>{thinaiEntry.glyphLabel}</span>
              </div>
              <h2 className="font-display mt-1 text-2xl font-semibold text-ink">
                {thinaiEntry.name}
              </h2>
              <p lang="ta" className="font-tamil-serif mt-0.5 text-sm text-accent">
                {thinaiEntry.tamilName}
              </p>
            </>
          )}
        </div>
      }
      onClose={onClose}
      className="md:max-w-lg"
    >
      {/* Folio Body */}
      <div className="space-y-6 px-5 py-5">
        {poem && (
          <PoemFolioBody
            poemId={poem.id}
            onSelectNode={onSelectNode}
            onFocusInView={onFocusInView}
            onChangeLens={onChangeLens}
            diagnostics={lintByPoem[poem.id] ?? []}
          />
        )}

        {place && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onFocusInView('map', place.id)}
                className="flex min-h-[38px] items-center gap-1.5 border border-line-strong bg-surface px-3 text-xs font-medium text-ink hover:border-accent"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('folio.frameMap')}</span>
              </button>
              <button
                type="button"
                onClick={() => onFocusInView('graph', place.id)}
                className="flex min-h-[38px] items-center gap-1.5 border border-line-strong bg-surface px-3 text-xs font-medium text-ink hover:border-accent"
              >
                <Network className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('folio.inspectGraph')}</span>
              </button>
            </div>

            <dl className="divide-y divide-divider border-y border-divider text-sm">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">Verified Coordinates (Fixed)</dt>
                <dd className="font-mono-tabular text-ink">
                  {place.coords[0].toFixed(4)}°N, {place.coords[1].toFixed(4)}°E
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">Elevation</dt>
                <dd className="font-mono-tabular text-ink">
                  {place.elevationM} m
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">Temporal Span</dt>
                <dd className="text-ink">{place.whenSpan}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">Attested Toponyms</dt>
                <dd className="text-right text-ink">{place.classicalNames}</dd>
              </div>
            </dl>

            <div>
              <h3 className="text-xs font-semibold text-ink-muted">
                Geomorphology & Paleocoastline
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">
                {place.geomorphologyNote}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-ink-muted">
                Archaeological Ground Truth
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">
                {place.archaeologyNote}
              </p>
              <p className="mt-1.5 text-xs text-ink-muted">
                Certainty assessment: {place.certaintyDetail}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-ink-muted">
                Poems Explicitly Attesting This Site
              </h3>
              <EntityLinkList
                items={placePoems.map((p) => ({
                  id: p.id,
                  title: `${p.work} ${p.poemNumber} — ${p.title}`,
                  subtitle: p.titleTamil,
                }))}
                onSelect={onSelectNode}
                emptyTitle="No attested poems yet"
                emptyDescription="Strict provenance: no poem in the seed corpus explicitly names this toponym, so no synthetic links are shown."
              />
            </div>
          </div>
        )}

        {karu && (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-ink">
              {karu.description}
            </p>
            {karu.category === 'deity' && (
              <div className="border border-line-strong bg-surface p-3 text-xs text-ink-muted">
                Under Tolkāppiyam Akattiṇaiyiyal 50, deities are strictly excluded from Uḷḷuṟai Uvamam literal elements.
              </div>
            )}
            <div>
              <h3 className="text-xs font-semibold text-ink-muted">
                Poems Featuring This Motif
              </h3>
              <EntityLinkList
                items={karuPoems.map((p) => ({
                  id: p.id,
                  title: `${p.work} ${p.poemNumber} — ${p.title}`,
                  subtitle: p.titleTamil,
                }))}
                onSelect={onSelectNode}
                emptyTitle="No poems feature this motif"
                emptyDescription="It is documented in the Tolkāppiyam matrix but not yet attested in a flagship verse."
              />
            </div>
          </div>
        )}

        {(poet || patron) && (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-ink">
              {poet ? poet.biography : patron?.biography}
            </p>
            {patron && PLACE_MAP[patron.seatPlaceId] && (
              <button
                type="button"
                onClick={() => onSelectNode(patron.seatPlaceId)}
                className="flex min-h-[38px] items-center gap-1.5 border border-line-strong bg-surface px-3 text-xs font-medium text-ink hover:border-accent"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Royal Seat: {PLACE_MAP[patron.seatPlaceId].label}</span>
              </button>
            )}
            <div>
              <h3 className="text-xs font-semibold text-ink-muted">
                Associated Sangam Verses
              </h3>
              <EntityLinkList
                items={kinPoems.map((p) => ({
                  id: p.id,
                  title: `${p.work} ${p.poemNumber} — ${p.title}`,
                  subtitle: p.titleTamil,
                }))}
                onSelect={onSelectNode}
                emptyTitle="No associated verses in this seed"
                emptyDescription="This figure appears in the wider Sangam corpus but no flagship poem is linked yet."
              />
            </div>
          </div>
        )}

        {thinaiEntry && (
          <div className="space-y-5">
            <dl className="divide-y divide-divider border-y border-divider text-sm">
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-ink-muted">Land (Nilam)</dt>
                <dd className="text-right text-ink">{thinaiEntry.land}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-ink-muted">Emotion (Uripporuḷ)</dt>
                <dd className="text-right text-ink">
                  {thinaiEntry.uriporul} — {thinaiEntry.uriporulMeaning}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-ink-muted">Time (Sirupoḻutu)</dt>
                <dd className="text-right text-ink">{thinaiEntry.sirupoluthuLabel}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-ink-muted">Deity (Teyvam)</dt>
                <dd className="text-right text-ink">{thinaiEntry.deity}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-ink-muted">Harp & Mode (Yāḻ / Paṇ)</dt>
                <dd className="text-right text-ink">{thinaiEntry.harpSummary}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-ink-muted">Puram Counterpart</dt>
                <dd className="text-right text-ink">
                  {PURATHINAI_MATRIX[thinaiEntry.puramCounterpart].name}
                </dd>
              </div>
            </dl>
            <div>
              <h3 className="text-xs font-semibold text-ink-muted">
                Poems in {thinaiEntry.name}
              </h3>
              <EntityLinkList
                items={thinaiPoems.map((p) => ({
                  id: p.id,
                  title: `${p.work} ${p.poemNumber} — ${p.title}`,
                  subtitle: p.titleTamil,
                }))}
                onSelect={onSelectNode}
                emptyTitle={`No ${thinaiEntry.name} poems in this seed`}
                emptyDescription="Switch to the Archive view to browse the full catalog."
              />
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
}
