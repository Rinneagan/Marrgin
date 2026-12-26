import { NextResponse } from "next/server";
import sharp from "sharp";
import { restGetPublicPiece } from "@/lib/serverFirestoreRest";

// Covers are mostly stored inside the piece as image data, which share previews can't load.
// This serves a public piece's cover from an address of its own, as a JPEG every app can show.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const piece = await restGetPublicPiece(id).catch(() => null);
  const cover: string = piece?.coverImage || "";

  const base64 = cover.match(/^data:image\/(?:webp|png|jpeg|gif|avif);base64,(.+)$/)?.[1];
  if (!base64) return new NextResponse("Not found", { status: 404 });

  try {
    const jpeg = await sharp(Buffer.from(base64, "base64"))
      .resize({ width: 1200, withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 82 })
      .toBuffer();
    return new NextResponse(new Uint8Array(jpeg), {
      // Short, so a cover stops being served soon after its piece is unpublished
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=300" },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
