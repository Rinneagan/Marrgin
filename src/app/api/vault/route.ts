import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { restGetRateLimit, restGetVaultedPieces, restSetRateLimit } from "@/lib/serverFirestoreRest";

const MAX_ATTEMPTS = 10;
const WINDOW_MS = 60_000;

// POST /api/vault { passphrase }: returns the vaulted pieces that passphrase opens
export async function POST(req: NextRequest) {
  try {
    const { passphrase } = await req.json().catch(() => ({}));
    if (typeof passphrase !== "string" || !passphrase.trim() || passphrase.length > 200) {
      return NextResponse.json({ error: "Passphrase is required" }, { status: 400 });
    }

    // Slow down guessing
    const ip =
      req.headers.get("x-nf-client-connection-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      "unknown";
    const key = "vault_" + crypto.createHash("sha256").update(ip).digest("hex").slice(0, 32);
    const rl = await restGetRateLimit(key);
    const inWindow = rl.exists && Date.now() - rl.lastCommentAtMs < WINDOW_MS;
    if (inWindow && rl.countInWindow >= MAX_ATTEMPTS) {
      return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
    }
    await restSetRateLimit(key, inWindow ? rl.countInWindow + 1 : 1);

    return NextResponse.json({ pieces: await restGetVaultedPieces(passphrase.trim()) });
  } catch (err) {
    console.error("Vault request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
