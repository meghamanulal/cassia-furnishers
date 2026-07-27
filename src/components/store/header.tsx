import { siteConfig } from "@/config/site";
import { getStoreShellData } from "@/lib/store/shell-data";
import { HeaderClient } from "./header-client";
import { StoreFooter as StoreFooterUI } from "./footer";

export async function StoreHeader() {
  const { categories, cartCount, user } = await getStoreShellData();

  return (
    <HeaderClient
      siteName={siteConfig.name}
      categories={categories}
      cartCount={cartCount}
      user={user}
    />
  );
}

export async function StoreFooter() {
  const { categories } = await getStoreShellData();
  return <StoreFooterUI categories={categories} />;
}
