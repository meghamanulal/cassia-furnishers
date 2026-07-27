import type { Metadata } from "next";
import { createPrivatePageMetadata } from "./metadata";

export function adminMetadata(title: string, path: string): Metadata {
  return createPrivatePageMetadata({ title, path });
}
