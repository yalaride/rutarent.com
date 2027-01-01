type Listener = () => void;

let active = false;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((listener) => listener());
}

/** Survives route changes — used for instant listing navigation. */
export function showListingNavLoader() {
  if (active) return;
  active = true;
  emit();
}

export function hideListingNavLoader() {
  if (!active) return;
  active = false;
  emit();
}

export function isListingNavLoaderActive() {
  return active;
}

export function subscribeListingNavLoader(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
