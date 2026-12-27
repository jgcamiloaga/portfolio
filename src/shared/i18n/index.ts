import es from "./es.json" with { type: "json" };
import en from "./en.json" with { type: "json" };

export type Locale = "es" | "en";
export type Dictionary = typeof es;

export const DEFAULT_LOCALE: Locale = "es";

const dictionaries: Record<Locale, Dictionary> = { es, en };

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

export function getIntlLocale(locale: Locale): string {
  return locale === "en" ? "en-US" : "es-ES";
}

export function getLocalePath(locale: Locale): string {
  return locale === "en" ? "/en/" : "/";
}
