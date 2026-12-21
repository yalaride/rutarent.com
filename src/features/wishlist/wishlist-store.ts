const STORAGE_KEY = "rutarent-wishlist";
const CHANGE_EVENT = "rutarent-wishlist";

function canUseStorage() {
  return typeof window !== "undefined";
}

export function readWishlistIds(): string[] {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
}

export function writeWishlistIds(ids: string[]) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function isWishlisted(id: string) {
  return readWishlistIds().includes(id);
}

export function toggleWishlistId(id: string) {
  const current = readWishlistIds();
  const next = current.includes(id)
    ? current.filter((item) => item !== id)
    : [...current, id];
  writeWishlistIds(next);
  return next.includes(id);
}

export function subscribeWishlist(onChange: () => void) {
  if (!canUseStorage()) return () => {};
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
