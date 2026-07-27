import type { Metadata } from "next";
import { AuthLayout } from "@/components/store/auth/auth-layout";
import { LoginForm } from "@/components/store/auth/login-form";
import { createPrivatePageMetadata } from "@/lib/seo/metadata";
import { siteConfig } from "@/config/site";
import { sanitizeCallbackUrl } from "@/lib/utils/safe-url";

export const metadata: Metadata = createPrivatePageMetadata({
  title: "Sign In",
  description: "Sign in to your Cassia Furnishers account.",
  path: "/login",
});

interface LoginPageProps {
  searchParams: Promise<{ callbackUrl?: string; registered?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const callbackUrl = sanitizeCallbackUrl(
    params.callbackUrl,
    siteConfig.url
  );
  const justRegistered = params.registered === "true";

  return (
    <AuthLayout
      title="Welcome back"
      subtitle={
        justRegistered
          ? "Your account has been created. Sign in to continue."
          : "Sign in to access your orders, wishlist, and more."
      }
    >
      {justRegistered && (
        <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-200">
          Account created successfully. Please sign in.
        </div>
      )}
      <LoginForm callbackUrl={callbackUrl} />
    </AuthLayout>
  );
}
