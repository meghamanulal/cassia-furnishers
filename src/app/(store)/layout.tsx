import { StoreHeader, StoreFooter } from "@/components/store/header";
import { SmoothScrollProvider } from "@/components/providers/smooth-scroll-provider";
import { StoreErrorManifestAnchor } from "@/components/store/store-error-manifest-anchor";
import { Toaster } from "@/components/ui/sonner";

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SmoothScrollProvider>
      <StoreErrorManifestAnchor />
      <StoreHeader />
      <main className="flex-1">{children}</main>
      <StoreFooter />
      <Toaster position="bottom-right" richColors />
    </SmoothScrollProvider>
  );
}
