import { useSyncExternalStore } from "react";

// Doomsday rejimi holati: "off" → "charging" (audio) → "doom-entering" → "doom"
let phase = "off";
const listeners = new Set();

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getDoomsdayPhase() {
  return phase;
}

export function setDoomsdayPhase(next) {
  if (next === phase) return;
  phase = next;
  listeners.forEach((fn) => fn());
}

// vizual Doom bosqichi: "doom-entering" (kartalar birin-ketin aylanmoqda) yoki "doom"
export function useDoomsday() {
  return useSyncExternalStore(
    subscribe,
    () => phase === "doom" || phase === "doom-entering",
    () => false
  );
}

export function useDoomsdayPhase() {
  return useSyncExternalStore(subscribe, getDoomsdayPhase, () => "off");
}
