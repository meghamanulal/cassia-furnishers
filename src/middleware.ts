import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth/auth.middleware";
import { authRateLimiter } from "@/lib/auth/rate-limit";
import { sanitizeCallbackUrl } from "@/lib/utils/safe-url";

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}

export default auth((request) => {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/auth")) {
    const isSensitiveAuthRoute =
      pathname.startsWith("/api/auth/callback") ||
      pathname.startsWith("/api/auth/signin");

    if (isSensitiveAuthRoute) {
      const ip = getClientIp(request);
      const { success } = authRateLimiter.check(`api-auth:${ip}`);

      if (!success) {
        return NextResponse.json(
          { error: "Too many requests. Please try again later." },
          { status: 429 }
        );
      }
    }
  }

  if (pathname.startsWith("/admin")) {
    if (!request.auth) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set(
        "callbackUrl",
        sanitizeCallbackUrl(pathname, request.nextUrl.origin)
      );
      return NextResponse.redirect(loginUrl);
    }
    if (request.auth.user?.role !== "admin") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  if (pathname.startsWith("/account") && !request.auth) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set(
      "callbackUrl",
      sanitizeCallbackUrl(pathname, request.nextUrl.origin)
    );
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    "/account/:path*",
    "/api/auth/:path*",
    "/api/admin/:path*",
  ],
};
