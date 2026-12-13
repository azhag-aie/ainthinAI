import { AlertTriangle, CheckCircle2, Compass, Info, Network } from 'lucide-react';
import {
  KARU_MAP,
  PATRON_MAP,
  PLACE_MAP,
  POEM_MAP,
  POET_MAP,
} from '../../data/corpus';
import {
  PERUMPOLUTHU_LABELS,
  PURATHINAI_MATRIX,
  SIRUPOLUTHU_MATRIX,
  TOLKAPPIYAM_MATRIX,
} from '../../data/tolkappiyamMatrix';
import type { GraphLens, LintDiagnostic, ViewMode } from '../../data/types';
import { useI18n } from '../../i18n';
import { TamilText } from '../TamilText';
export function PoemFolioBody({
  poemId,
  onSelectNode,
  onFocusInView,
  onChangeLens,
  diagnostics,
}: {
  poemId: string;
  onSelectNode: (id: string) => void;
  onFocusInView: (view: ViewMode, nodeId: string) => void;
  onChangeLens: (lens: GraphLens) => void;
  diagnostics: LintDiagnostic[];
}) {
  const { t } = useI18n();
  const poem = POEM_MAP[poemId];
  if (!poem) return null;

  const poet = POET_MAP[poem.poetId];
  const patron = poem.patronId ? PATRON_MAP[poem.patronId] : null;
  const thinaiInfo = TOLKAPPIYAM_MATRIX[poem.thinai];
  const hasErrors = diagnostics.some((d) => d.severity === 'error');
  const allKaru = [
    ...poem.karupporul.deity,
    ...poem.karupporul.flora,
    ...poem.karupporul.fauna,
    ...poem.karupporul.water,
  ];

  return (
    <div className="space-y-6">
      {/* Quick Spatial & Graph Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onFocusInView('map', poem.id)}
          className="flex min-h-[36px] items-center gap-1.5 border border-line-strong bg-surface px-3 text-xs font-medium text-ink hover:border-accent"
        >
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('folio.frameRegion')}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onFocusInView('graph', poem.id);
            if (poem.ullurai) onChangeLens('ullurai');
            else if (poem.iraicchi) onChangeLens('iraicchi');
          }}
          className="flex min-h-[36px] items-center gap-1.5 border border-line-strong bg-surface px-3 text-xs font-medium text-ink hover:border-accent"
        >
          <Network className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('folio.inspectConnections')}</span>
        </button>
      </div>

      {/* Classical Tamil Moolam (Unicode NFC, Noto Serif Tamil) */}
      <section aria-label="Original Tamil verse">
        <div className="border-y border-line bg-surface px-4 py-4">
          <div lang="ta" className="font-tamil-serif space-y-1.5 text-base leading-relaxed text-ink">
            {poem.moolam.map((line, i) => (
              <p key={i}>{line.normalize('NFC')}</p>
            ))}
          </div>
          <div className="mt-3 space-y-0.5 border-t border-divider pt-3 text-xs italic leading-relaxed text-ink-muted">
            {poem.transliteration.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        </div>
      </section>

      {/* Plain-Prose English Rendering (CC BY 4.0) */}
      <section aria-label="English translation">
        <h3 className="text-xs font-semibold text-ink-muted">
          {t('folio.englishRendering')}
        </h3>
        <p className="mt-1.5 text-[15px] leading-relaxed text-ink">
          {poem.translation}
        </p>
      </section>

      {/* Dramatic Situation (Thurai & Speaker) */}
      <section className="border-t border-divider pt-4">
        <dl className="space-y-2 text-xs">
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">Poet</dt>
            <dd>
              {poet ? (
                <button
                  type="button"
                  onClick={() => onSelectNode(poet.id)}
                  className="font-medium text-accent underline-offset-2 hover:underline"
                >
                  {poet.name} (<TamilText>{poet.tamilName}</TamilText>)
                </button>
              ) : (
                'Unknown'
              )}
            </dd>
          </div>
          {patron && (
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">Patron</dt>
              <dd>
                <button
                  type="button"
                  onClick={() => onSelectNode(patron.id)}
                  className="font-medium text-accent underline-offset-2 hover:underline"
                >
                  {patron.name} (<TamilText>{patron.tamilName}</TamilText>)
                </button>
              </dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">Speaker</dt>
            <dd className="text-ink">{poem.speaker}</dd>
          </div>
          <div className="flex flex-col gap-1 pt-1">
            <dt className="text-ink-muted">Tuṟai (Classical Colophon)</dt>
            <dd className="leading-relaxed text-ink">{poem.thurai}</dd>
          </div>
        </dl>
      </section>

      {/* Mutualporul/Structure */}
      <section className="cv-section border-t border-divider pt-4">
        <h3 className="text-xs font-semibold text-ink-muted">
          {t('folio.poeticStructure')}
        </h3>
        <dl className="mt-2 divide-y divide-divider border-y border-divider text-xs">
          <div className="flex justify-between gap-4 py-2">
            <dt className="text-ink-muted">Mutalporuḷ (Season & Time)</dt>
            <dd className="text-right text-ink">
              {poem.mutalporul.perumpoluthu
                ? PERUMPOLUTHU_LABELS[poem.mutalporul.perumpoluthu].name
                : `Default (${thinaiInfo.name})`}
              {' · '}
              {poem.mutalporul.sirupoluthu
                ? SIRUPOLUTHU_MATRIX[poem.mutalporul.sirupoluthu].label
                : thinaiInfo.sirupoluthuLabel}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-2">
            <dt className="text-ink-muted">
              {poem.corpusDivision === 'puram' ? 'Purattiṇai' : 'Uripporuḷ'}
            </dt>
            <dd className="text-right text-ink">
              {poem.corpusDivision === 'puram' && poem.purathinai
                ? `${PURATHINAI_MATRIX[poem.purathinai].name} (${PURATHINAI_MATRIX[poem.purathinai].tamilName})`
                : `${poem.uriporul} — ${thinaiInfo.uriporulMeaning}`}
            </dd>
          </div>
          <div className="flex flex-col gap-1.5 py-2">
            <dt className="text-ink-muted">Karupporuḷ Motifs</dt>
            <dd className="flex flex-wrap gap-x-3 gap-y-1 text-ink">
              {allKaru.length > 0 ? (
                allKaru.map((kid) => {
                  const k = KARU_MAP[kid];
                  if (!k) return null;
                  return (
                    <button
                      key={kid}
                      type="button"
                      onClick={() => onSelectNode(kid)}
                      className="text-left font-medium text-accent underline-offset-2 hover:underline"
                    >
                      {k.label}
                    </button>
                  );
                })
              ) : (
                <span className="text-ink-muted">None explicitly named in verse</span>
              )}
            </dd>
          </div>
        </dl>
      </section>

      {/* Indirect Meaning: Ullurai Uvamam vs Iraicchi */}
      {(poem.ullurai || poem.iraicchi) && (
        <section className="cv-section space-y-3 border-t border-divider pt-4">
          {poem.ullurai && (
            <div className="border border-line bg-surface p-3.5">
              <div className="text-xs font-semibold text-ink">
                {t('folio.ulluraiTitle')} ({poem.ullurai.subtype})
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink">
                {poem.ullurai.impliedMeaning}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                <span>Non-deity elements:</span>
                {poem.ullurai.literalElements.map((el) => (
                  <button
                    key={el}
                    type="button"
                    onClick={() => onSelectNode(el)}
                    className="font-medium text-accent hover:underline"
                  >
                    {KARU_MAP[el]?.label ?? el}
                  </button>
                ))}
              </div>
            </div>
          )}

          {poem.iraicchi && (
            <div className="border border-line bg-surface p-3.5">
              <div className="text-xs font-semibold text-ink">
                {t('folio.iraicchiTitle')} (Poruḷiyal 35)
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Cue: {poem.iraicchi.ecologicalCue}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink">
                {poem.iraicchi.emotionalResonance}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Strict Textual Provenance: Attested Places vs Archetypal Camera Anchor */}
      <section className="cv-section border-t border-divider pt-4">
        <h3 className="text-xs font-semibold text-ink-muted">
          {t('folio.provenance')}
        </h3>
        <dl className="mt-2 space-y-2 text-xs">
          <div className="flex flex-col gap-1">
            <dt className="text-ink-muted">Attested Places in Verse</dt>
            <dd className="text-ink">
              {poem.attestedPlaces.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {poem.attestedPlaces.map((pid) => (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => onSelectNode(pid)}
                      className="font-medium text-accent hover:underline"
                    >
                      {PLACE_MAP[pid]?.label ?? pid}
                    </button>
                  ))}
                </div>
              ) : (
                <span>
                  None named in verse (strict provenance — zero synthetic place edges emitted)
                </span>
              )}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">Archetypal Camera Anchor</dt>
            <dd className="text-right text-ink">
              {poem.archetypalRegionAnchor.region}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">Tamil Moolam Source</dt>
            <dd className="text-right text-ink">{poem.textSource}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">Translation License</dt>
            <dd className="text-right text-ink">
              {poem.translationLicense}
            </dd>
          </div>
        </dl>
      </section>

      {/* Semantic Resonance Links */}
      {poem.resonatesWith.length > 0 && (
        <section className="cv-section border-t border-divider pt-4">
          <h3 className="text-xs font-semibold text-ink-muted">
            {t('folio.resonance')}
          </h3>
          <div className="mt-2 divide-y divide-divider border-t border-divider">
            {poem.resonatesWith.map((res) => {
              const target = POEM_MAP[res.targetPoemId];
              if (!target) return null;
              return (
                <button
                  key={res.targetPoemId}
                  type="button"
                  onClick={() => onSelectNode(target.id)}
                  className="block w-full py-2.5 text-left hover:text-accent"
                >
                  <div className="flex items-center justify-between text-xs font-medium text-ink">
                    <span>
                      {target.work} {target.poemNumber} — {target.title}
                    </span>
                    <span className="font-mono-tabular text-accent">
                      {Math.round(res.score * 100)}%
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {res.reason}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Live Poetic Linter Status */}
      <section className="border-t border-divider pt-4">
        <div className="flex items-center gap-2 text-xs font-medium">
          {hasErrors ? (
            <>
              <AlertTriangle className="h-4 w-4 text-danger" aria-hidden="true" />
              <span className="text-danger">Linter flagged grammatical violations</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
              <span className="text-success">
                Verified against Tolkāppiyam & Provenance Rules
              </span>
            </>
          )}
        </div>
        {diagnostics.length > 0 && (
          <ul className="mt-2 space-y-1.5 text-xs text-ink-muted">
            {diagnostics.map((d, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  <strong className="text-ink">{d.citation}:</strong> {d.message}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
