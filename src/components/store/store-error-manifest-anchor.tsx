"use client";

import StoreErrorUI from "@/components/store/store-error-ui";

// Ensures the store error boundary module is in the Turbopack client manifest.
void StoreErrorUI;

export function StoreErrorManifestAnchor() {
  return null;
}
