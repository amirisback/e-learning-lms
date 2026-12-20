"use client";

import { useSyncExternalStore } from "react";
import type { LmsStoreState } from "@/types/lms";
import {
  getDefaultLmsSnapshot,
  getLmsClientSnapshot,
  subscribeLmsStore,
} from "@/lib/lms-storage";

const subscribeHydrated = (): (() => void) => () => {};

export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  );
}

export function useLmsStore(): LmsStoreState {
  return useSyncExternalStore(
    subscribeLmsStore,
    getLmsClientSnapshot,
    getDefaultLmsSnapshot
  );
}
