import { NextRequest, NextResponse } from "next/server";
import { restCountReader } from "@/lib/serverFirestoreRest";
import { SITE_URL } from "@/lib/site";

// Adds one read or share to a published piece's total. Nothing about the reader is stored.
export async function POST(req: NextRequest) {
  // Preview copies share the live database, so only the real site may count
  if (req.headers.get("origin") !== SITE_URL) return new NextResponse(null, { status: 204 });

  const { pieceId, event } = (await req.json().catch(() => null)) ?? {};
  if (typeof pieceId !== "string" || !/^[\w-]{1,128}$/.test(pieceId) || (event !== "read" && event !== "share")) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const counted = await restCountReader(pieceId, event);
    return new NextResponse(null, { status: counted ? 204 : 404 });
  } catch (error) {
    console.error("Error counting reader:", error);
    return NextResponse.json({ error: "Could not count" }, { status: 500 });
  }
}
