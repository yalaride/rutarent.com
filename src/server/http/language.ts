const PRODUCT_LANGUAGES = new Set(["en", "es", "ar"]);

/** Nest product routes accept `en`, `es`, and `ar` on `X-Language`. */
export function productLanguage(value?: string | null): string {
  const code = value?.trim().toLowerCase().slice(0, 2) ?? "";
  return PRODUCT_LANGUAGES.has(code) ? code : "en";
}
