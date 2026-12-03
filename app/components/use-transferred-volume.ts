"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

function readVolume() {
  const value = Number(new URLSearchParams(window.location.search).get("panelsPerMonth"));
  return Number.isSafeInteger(value) && value > 0 && value <= 1e9 ? value : undefined;
}

export function useTransferredVolume() {
  return useSyncExternalStore(subscribe, readVolume, () => undefined);
}
