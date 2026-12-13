import type { Locale, TranslationVars } from './types';

/** Replaces `{{name}}` placeholders; unknown placeholders are left intact. */
export function interpolate(
  template: string,
  vars?: TranslationVars,
): string {
  if (!vars) return template;
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name)
      ? String(vars[name])
      : match,
  );
}

const pluralRulesCache = new Map<Locale, Intl.PluralRules>();

export function pluralCategory(locale: Locale, count: number): string {
  let rules = pluralRulesCache.get(locale);
  if (!rules) {
    rules = new Intl.PluralRules(locale);
    pluralRulesCache.set(locale, rules);
  }
  return rules.select(count);
}

/** `search.results` + 2 -> `search.results_other` (locale-aware). */
export function pluralKey(
  base: string,
  locale: Locale,
  count: number,
): string {
  return `${base}_${pluralCategory(locale, count)}`;
}

/** Locale lookup with an English fallback; never returns an empty string. */
export function resolveTranslation(
  dictionary: Record<string, string>,
  fallback: Record<string, string>,
  key: string,
): string {
  return dictionary[key] ?? fallback[key] ?? key;
}
