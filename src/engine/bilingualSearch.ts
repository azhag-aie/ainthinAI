import {
  ALIAS_DICTIONARY,
  FLAGSHIP_POEMS,
  KARUPPORUL_CATALOG,
  PATRONS_CATALOG,
  POETS_CATALOG,
} from '../data/corpus';
import { SANGAM_GAZETTEER } from '../data/gazetteer';
import { TOLKAPPIYAM_MATRIX } from '../data/tolkappiyamMatrix';
import type { GraphNodeType, ThinaiId } from '../data/types';

export interface SearchDocument {
  id: string;
  type: GraphNodeType;
  title: string;
  tamilTitle: string;
  thinai: ThinaiId | 'puram';
  subtitle: string;
  searchableText: string;
  tokens: string[];
  foldedTitle?: string;
  tokenSet?: Set<string>;
}

export interface SearchResult {
  doc: SearchDocument;
  score: number;
  matchedTokens: string[];
}

export type SearchTypeCounts = Record<GraphNodeType | 'all', number>;

export interface SearchCorpusWithCountsResult {
  results: SearchResult[];
  counts: SearchTypeCounts;
}

const CHUNK_LIMIT = 8000;

let sharedSegmenter: Intl.Segmenter | null = null;
function getTamilSegmenter(): Intl.Segmenter | null {
  if (sharedSegmenter) return sharedSegmenter;
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    sharedSegmenter = new Intl.Segmenter('ta', { granularity: 'word' });
    return sharedSegmenter;
  }
  return null;
}

const ASCII_ONLY_RE = /^[\u0000-\u007f]*$/;

/**
 * Fold ISO-15919 Latin diacritics (kuṟiñci -> kurinci, pālai -> palai)
 * while keeping Unicode NFC Tamil combining vowel signs intact.
 */
export function foldSearchTerm(term: string): string {
  if (ASCII_ONLY_RE.test(term)) {
    return term.toLowerCase();
  }
  const nfc = term.normalize('NFC').replace(/[\u200C\u200D]/g, '');
  // Only decompose non-ASCII Latin characters; preserve ASCII and Tamil script (\u0B80-\u0BFF) untouched
  let out = '';
  for (const ch of nfc) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x80) {
      out += ch.toLowerCase();
    } else if (code >= 0x0b80 && code <= 0x0bff) {
      out += ch;
    } else {
      out += ch
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
    }
  }
  return out.normalize('NFC');
}

/**
 * Tamil-safe tokenizer using Intl.Segmenter('ta', { granularity: 'word' })
 * with stanza/line chunking (< 8k chars) to avoid RangeError call-stack limits
 * on long Pattuppāṭṭu idylls.
 */
export function tokenizeBilingual(text: string): string[] {
  const folded = foldSearchTerm(text);
  const segmenter = getTamilSegmenter();
  const tokens: string[] = [];

  const processChunk = (chunk: string) => {
    if (segmenter) {
      for (const seg of segmenter.segment(chunk)) {
        if (seg.isWordLike && seg.segment.length > 0) {
          tokens.push(seg.segment);
        }
      }
    } else {
      for (const part of chunk.split(/[\s,.;:!?()[\]"'—–-]+/)) {
        if (part.length > 0) tokens.push(part);
      }
    }
  };

  if (folded.length <= CHUNK_LIMIT) {
    processChunk(folded);
  } else {
    const lines = folded.split(/\r?\n/);
    let buffer = '';
    for (const line of lines) {
      if (buffer.length + line.length + 1 > CHUNK_LIMIT) {
        if (buffer.length > 0) processChunk(buffer);
        buffer = line.length > CHUNK_LIMIT ? line.slice(0, CHUNK_LIMIT) : line;
      } else {
        buffer = buffer ? `${buffer}\n${line}` : line;
      }
    }
    if (buffer.length > 0) processChunk(buffer);
  }

  return tokens;
}

export function buildSearchIndex(): SearchDocument[] {
  const docs: SearchDocument[] = [];

  for (const poem of FLAGSHIP_POEMS) {
    const text = [
      poem.work,
      poem.workTamil,
      String(poem.poemNumber),
      poem.title,
      poem.titleTamil,
      poem.thinai,
      poem.purathinai ?? '',
      poem.thurai,
      poem.speaker,
      poem.moolam.join(' '),
      poem.transliteration.join(' '),
      poem.translation,
      poem.ullurai?.impliedMeaning ?? '',
      poem.iraicchi?.emotionalResonance ?? '',
    ].join(' ');
    const title = `${poem.work} ${poem.poemNumber} — ${poem.title}`;
    const tokens = Array.from(new Set(tokenizeBilingual(text)));
    docs.push({
      id: poem.id,
      type: 'poem',
      title,
      tamilTitle: poem.titleTamil,
      thinai: poem.corpusDivision === 'puram' ? 'puram' : poem.thinai,
      subtitle: `${poem.corpusDivision === 'puram' ? 'Puram' : 'Akam'} · ${TOLKAPPIYAM_MATRIX[poem.thinai].name}`,
      searchableText: foldSearchTerm(text),
      tokens,
      foldedTitle: foldSearchTerm(`${title} ${poem.titleTamil}`),
      tokenSet: new Set(tokens),
    });
  }

  for (const place of SANGAM_GAZETTEER) {
    const text = [
      place.label,
      place.tamilName,
      place.classicalNames,
      place.dynasty,
      place.thinai,
      place.geomorphologyNote,
      place.archaeologyNote,
      ...place.names.map((n) => n.toponym),
    ].join(' ');
    const tokens = Array.from(new Set(tokenizeBilingual(text)));
    docs.push({
      id: place.id,
      type: 'place',
      title: place.label,
      tamilTitle: place.tamilName,
      thinai: place.thinai,
      subtitle: `${place.dynasty} · ${place.certainty} (${place.elevationM} m)`,
      searchableText: foldSearchTerm(text),
      tokens,
      foldedTitle: foldSearchTerm(`${place.label} ${place.tamilName}`),
      tokenSet: new Set(tokens),
    });
  }

  for (const karu of KARUPPORUL_CATALOG) {
    const text = [
      karu.label,
      karu.tamilName,
      karu.category,
      karu.canonicalThinai,
      ...karu.aliases,
      karu.description,
    ].join(' ');
    const tokens = Array.from(new Set(tokenizeBilingual(text)));
    docs.push({
      id: karu.id,
      type: 'karupporul',
      title: karu.label,
      tamilTitle: karu.tamilName,
      thinai: karu.canonicalThinai,
      subtitle: `Karupporuḷ · ${karu.category}`,
      searchableText: foldSearchTerm(text),
      tokens,
      foldedTitle: foldSearchTerm(`${karu.label} ${karu.tamilName}`),
      tokenSet: new Set(tokens),
    });
  }

  for (const poet of POETS_CATALOG) {
    const text = [poet.name, poet.tamilName, poet.era, poet.biography].join(' ');
    const tokens = Array.from(new Set(tokenizeBilingual(text)));
    docs.push({
      id: poet.id,
      type: 'poet',
      title: poet.name,
      tamilTitle: poet.tamilName,
      thinai: 'puram',
      subtitle: `Sangam Poet · ${poet.era}`,
      searchableText: foldSearchTerm(text),
      tokens,
      foldedTitle: foldSearchTerm(`${poet.name} ${poet.tamilName}`),
      tokenSet: new Set(tokens),
    });
  }

  for (const patron of PATRONS_CATALOG) {
    const text = [
      patron.name,
      patron.tamilName,
      patron.dynasty,
      patron.biography,
    ].join(' ');
    const tokens = Array.from(new Set(tokenizeBilingual(text)));
    docs.push({
      id: patron.id,
      type: 'patron',
      title: patron.name,
      tamilTitle: patron.tamilName,
      thinai: 'puram',
      subtitle: `Patron · ${patron.dynasty}`,
      searchableText: foldSearchTerm(text),
      tokens,
      foldedTitle: foldSearchTerm(`${patron.name} ${patron.tamilName}`),
      tokenSet: new Set(tokens),
    });
  }

  return docs;
}

let cachedSearchIndex: SearchDocument[] | null = null;
function getSearchIndex(): SearchDocument[] {
  return (cachedSearchIndex ??= buildSearchIndex());
}

/** Pre-builds the bilingual search index during idle or hover before open. */
export function prewarmSearchIndex(): void {
  void getSearchIndex();
}

const MAX_SEARCH_QUERY_LENGTH = 256;

function scoreSearchDocument(
  doc: SearchDocument,
  queryTokens: string[],
  aliasBoostIds: Set<string>,
): SearchResult | null {
  let score = aliasBoostIds.has(doc.id) ? 12 : 0;
  const matched = new Set<string>();
  const titleFolded =
    doc.foldedTitle ?? foldSearchTerm(`${doc.title} ${doc.tamilTitle}`);
  const tokenSet = doc.tokenSet;

  for (const qt of queryTokens) {
    let tokenScore = 0;
    if (tokenSet ? tokenSet.has(qt) : doc.tokens.includes(qt)) {
      tokenScore = 6;
    } else if (doc.tokens.some((t) => t.startsWith(qt))) {
      tokenScore = 4;
    } else if (doc.searchableText.includes(qt)) {
      tokenScore = 2.5;
    }

    if (tokenScore > 0) {
      if (titleFolded.includes(qt)) tokenScore *= 1.8;
      score += tokenScore;
      matched.add(qt);
    }
  }

  if (score > 0 && matched.size >= Math.min(1, queryTokens.length)) {
    if (matched.size === queryTokens.length) score += 4;
    return {
      doc,
      score,
      matchedTokens: Array.from(matched),
    };
  }
  return null;
}

export function searchCorpus(
  query: string,
  filterType: GraphNodeType | 'all' = 'all',
  docs: SearchDocument[] = getSearchIndex(),
  limit = 24,
): SearchResult[] {
  const trimmed = query.trim().slice(0, MAX_SEARCH_QUERY_LENGTH);

  if (!trimmed) {
    const out: SearchResult[] = [];
    for (const doc of docs) {
      if (filterType !== 'all' && doc.type !== filterType) continue;
      out.push({ doc, score: 1, matchedTokens: [] });
      if (out.length >= limit) break;
    }
    return out;
  }

  const queryTokens = tokenizeBilingual(trimmed);
  if (queryTokens.length === 0) return [];

  // Resolve any canonical taxonomy aliases
  const aliasBoostIds = new Set<string>();
  for (const qt of queryTokens) {
    if (Object.hasOwn(ALIAS_DICTIONARY, qt)) {
      aliasBoostIds.add(ALIAS_DICTIONARY[qt]);
    }
  }

  const results: SearchResult[] = [];
  for (const doc of docs) {
    if (filterType !== 'all' && doc.type !== filterType) continue;
    const hit = scoreSearchDocument(doc, queryTokens, aliasBoostIds);
    if (hit) results.push(hit);
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit);
}

/**
 * Single-pass search returning both capped results for `filterType` and exact
 * uncapped counts across every entity type tab.
 */
export function searchCorpusWithCounts(
  query: string,
  filterType: GraphNodeType | 'all' = 'all',
  docs: SearchDocument[] = getSearchIndex(),
  limit = 24,
): SearchCorpusWithCountsResult {
  const counts: SearchTypeCounts = {
    all: 0,
    poem: 0,
    thinai: 0,
    place: 0,
    karupporul: 0,
    poet: 0,
    patron: 0,
  };
  const trimmed = query.trim().slice(0, MAX_SEARCH_QUERY_LENGTH);

  if (!trimmed) {
    const results: SearchResult[] = [];
    for (const doc of docs) {
      counts.all += 1;
      counts[doc.type] += 1;
      if (
        (filterType === 'all' || doc.type === filterType) &&
        results.length < limit
      ) {
        results.push({ doc, score: 1, matchedTokens: [] });
      }
    }
    return { results, counts };
  }

  const queryTokens = tokenizeBilingual(trimmed);
  if (queryTokens.length === 0) return { results: [], counts };

  const aliasBoostIds = new Set<string>();
  for (const qt of queryTokens) {
    if (Object.hasOwn(ALIAS_DICTIONARY, qt)) {
      aliasBoostIds.add(ALIAS_DICTIONARY[qt]);
    }
  }

  const results: SearchResult[] = [];
  for (const doc of docs) {
    const hit = scoreSearchDocument(doc, queryTokens, aliasBoostIds);
    if (!hit) continue;
    counts.all += 1;
    counts[doc.type] += 1;
    if (filterType === 'all' || doc.type === filterType) {
      results.push(hit);
    }
  }

  results.sort((a, b) => b.score - a.score);
  return {
    results: results.slice(0, limit),
    counts,
  };
}
