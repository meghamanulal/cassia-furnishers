import type { NextAuthConfig } from "next-auth";
import type { UserRole } from "@/types";

function asUserRole(value: unknown): UserRole {
  return value === "admin" ? "admin" : "customer";
}

function getSecret(): string {
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;

  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "AUTH_SECRET (or NEXTAUTH_SECRET) is required in production"
      );
    }
    return "development-only-secret-min-32-characters-long";
  }

  return secret;
}

export const authConfig = {
  secret: getSecret(),
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id!;
        token.role = user.role as UserRole;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.role = asUserRole(token.role);
      }
      return session;
    },
  },
  trustHost: true,
} satisfies NextAuthConfig;
