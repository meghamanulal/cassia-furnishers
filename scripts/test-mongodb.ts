/**
 * MongoDB connection diagnostic.
 * Run: npx tsx scripts/test-mongodb.ts
 *
 * Prints the parsed host, database name, connection result, and the full
 * underlying MongoDB driver error so we can pinpoint the root cause.
 */

import "./load-env";
import mongoose from "mongoose";

function parseUri(uri: string) {
  try {
    // mongodb+srv://user:pass@host/db?params
    const withoutScheme = uri.replace(/^mongodb(\+srv)?:\/\//, "");
    const isSrv = uri.startsWith("mongodb+srv://");
    const [credsAndHost, ...rest] = withoutScheme.split("/");
    const atIndex = credsAndHost.lastIndexOf("@");
    const creds = atIndex >= 0 ? credsAndHost.slice(0, atIndex) : "";
    const host = atIndex >= 0 ? credsAndHost.slice(atIndex + 1) : credsAndHost;
    const username = creds.includes(":") ? creds.split(":")[0] : creds;
    const rawPassword = creds.includes(":") ? creds.slice(creds.indexOf(":") + 1) : "";
    const afterHost = rest.join("/");
    const dbName = afterHost.split("?")[0] || "(none — defaults to 'test')";

    return { isSrv, username, rawPassword, host, dbName };
  } catch {
    return null;
  }
}

async function main() {
  const uri = process.env.MONGODB_URI;

  console.log("──────────────────────────────────────────────");
  console.log(" MongoDB Connection Diagnostic");
  console.log("──────────────────────────────────────────────\n");

  if (!uri) {
    console.error("❌ MONGODB_URI is not set in .env.local");
    process.exit(1);
  }

  const parsed = parseUri(uri);
  if (!parsed) {
    console.error("❌ Could not parse MONGODB_URI");
    process.exit(1);
  }

  // Detect characters in the password that require percent-encoding.
  const needsEncoding = /[:/?#[\]@!$&'()*+,;=%]/.test(parsed.rawPassword);

  console.log("Scheme (SRV):        ", parsed.isSrv ? "mongodb+srv" : "mongodb");
  console.log("Parsed host:         ", parsed.host);
  console.log("Username:            ", parsed.username);
  console.log("Password length:     ", parsed.rawPassword.length);
  console.log("Password needs encode:", needsEncoding ? "⚠️  YES" : "no");
  console.log("Database name:       ", parsed.dbName);
  console.log("\nAttempting connection (10s timeout)...\n");

  const started = Date.now();

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });

    const elapsed = Date.now() - started;
    console.log(`✅ CONNECTION SUCCESS (${elapsed}ms)`);
    console.log("Connected database:  ", conn.connection.name);
    console.log("Host:                ", conn.connection.host);
    console.log("Ready state:         ", conn.connection.readyState, "(1 = connected)");

    const admin = conn.connection.db?.admin();
    if (admin) {
      const ping = await admin.ping();
      console.log("Ping result:         ", JSON.stringify(ping));
    }

    await mongoose.disconnect();
    console.log("\nDisconnected cleanly.");
    process.exit(0);
  } catch (error) {
    const elapsed = Date.now() - started;
    console.error(`❌ CONNECTION FAILED (${elapsed}ms)\n`);

    if (error instanceof Error) {
      console.error("Error name:    ", error.name);
      console.error("Error message: ", error.message);

      // MongoServerSelectionError carries a `reason` with per-host detail.
      const reason = (error as unknown as { reason?: unknown }).reason;
      if (reason) {
        console.error("\nDriver reason:");
        console.dir(reason, { depth: 6 });
      }

      const code = (error as unknown as { code?: unknown }).code;
      if (code !== undefined) console.error("\nError code:    ", code);
    } else {
      console.error(error);
    }

    console.error("\n── Likely causes for ReplicaSetNoPrimary ──");
    console.error("1. Your current IP is not in Atlas → Network Access allowlist.");
    console.error("2. The cluster is paused/sleeping (free tier auto-pauses).");
    console.error("3. A firewall/VPN is blocking outbound port 27017 / SRV DNS.");
    console.error("4. Wrong credentials (auth fails surface differently, but check).");

    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
}

main();
