export const isEmpty = (v: unknown) =>
  v === undefined ||
  v === null ||
  v === "" ||
  (Array.isArray(v) && v.length === 0);

export function clean<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map(clean).filter((v) => !isEmpty(v)) as unknown as T;
  }
  if (obj && typeof obj === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      const c = clean(v);
      if (
        !isEmpty(c) &&
        !(typeof c === "object" && Object.keys(c as object).length === 0)
      ) {
        out[k] = c;
      }
    }
    return out as T;
  }
  return obj;
}

// Use on UI only — NEVER inside JSON-LD
export const orNA = (v: unknown) => (isEmpty(v) ? "NA" : String(v));
