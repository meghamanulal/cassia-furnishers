import type { Metadata } from "next";
import { AuthLayout } from "@/components/store/auth/auth-layout";
import { RegisterForm } from "@/components/store/auth/register-form";
import { createPrivatePageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPrivatePageMetadata({
  title: "Create Account",
  description: "Create your Cassia Furnishers account.",
  path: "/register",
});

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Join Cassia"
      subtitle="Create an account to save your wishlist, track orders, and enjoy a personalized experience."
    >
      <RegisterForm />
    </AuthLayout>
  );
}
