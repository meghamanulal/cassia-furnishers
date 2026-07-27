import { NextResponse } from "next/server";
import { isDbConfigured } from "@/config/env";
import { connectDB, isDbConnected } from "@/lib/db/mongodb";

export async function GET() {
  const checks: Record<string, string> = {
    app: "ok",
    database: "not_configured",
    timestamp: new Date().toISOString(),
  };

  if (isDbConfigured()) {
    try {
      await connectDB();
      checks.database = isDbConnected() ? "connected" : "disconnected";
    } catch {
      checks.database = "error";
    }
  }

  const isHealthy = checks.app === "ok";

  return NextResponse.json(
    {
      status: isHealthy ? "healthy" : "unhealthy",
      service: "cassia-furnishers",
      version: "0.1.0",
      phase: 1,
      checks,
    },
    { status: isHealthy ? 200 : 503 }
  );
}
