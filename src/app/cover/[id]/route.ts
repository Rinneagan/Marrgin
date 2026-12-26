import { NextResponse } from "next/server";
import sharp from "sharp";
import { restGetPublicPiece } from "@/lib/serverFirestoreRest";
import { COVER_WIDTH, decodeStoredCover, isGeneratorCover } from "@/lib/cover";

const GENERATOR_TIMEOUT_MS = 8000;

function notFound() {
  return new NextResponse("Not found", {
    status: 404,
    headers: { "Cache-Control": "public, max-age=60", "Netlify-CDN-Cache-Control": "public, durable, max-age=60" },
  });
}

// Serves a public piece's cover from an address of its own, as a JPEG every app can show.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const piece = await restGetPublicPiece(id).catch(() => null);
  const cover: string = piece?.coverImage || "";

  try {
    let source = decodeStoredCover(cover);
    if (!source && isGeneratorCover(cover)) {
      const res = await fetch(cover, { signal: AbortSignal.timeout(GENERATOR_TIMEOUT_MS), cache: "no-store" });
      if (!res.ok) throw new Error(`Cover host answered ${res.status}`);
      source = Buffer.from(await res.arrayBuffer());
    }
    if (!source) return notFound();

    const jpeg = await sharp(source)
      .resize({ width: COVER_WIDTH, withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 82 })
      .toBuffer();
    return new NextResponse(new Uint8Array(jpeg), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "public, max-age=300",
        // The CDN answers at once with its copy and checks for a newer one behind the scenes, so
        // apps never wait and a cover still goes away soon after its piece is unpublished
        "Netlify-CDN-Cache-Control": "public, durable, max-age=300, stale-while-revalidate=604800",
      },
    });
  } catch {
    // Let the app try the original address itself
    if (isGeneratorCover(cover)) return NextResponse.redirect(cover, 302);
    return notFound();
  }
}
