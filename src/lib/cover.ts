import { createHash } from "crypto";
import sharp from "sharp";

// Server only: imports sharp and Node's crypto.

export const COVER_WIDTH = 1200;

// Covers are mostly stored inside the piece as image data, which share previews can't load.
export function decodeStoredCover(cover: string): Buffer | null {
  const base64 = cover.match(/^data:image\/(?:webp|png|jpeg|gif|avif);base64,(.+)$/)?.[1];
  return base64 ? Buffer.from(base64, "base64") : null;
}

// Some covers are still on the image generator that made them, which can be slow to answer
export function isGeneratorCover(cover: string): boolean {
  return cover.startsWith("https://image.pollinations.ai/");
}

// The image to put in a piece's share preview. Apps give up on slow or unmeasured images, so
// covers go through /cover, which caches them. The version gives a changed cover a new address.
export async function getShareCover(pieceId: string, cover: string | undefined) {
  if (!cover) return null;
  const stored = decodeStoredCover(cover);
  if (!stored && !isGeneratorCover(cover)) return cover.startsWith("https://") ? { url: cover } : null;

  const version = createHash("sha256").update(cover).digest("hex").slice(0, 8);
  const image = { url: `/cover/${pieceId}?v=${version}`, type: "image/jpeg" };
  if (!stored) return image;

  const { width, height } = await sharp(stored).metadata().catch(() => ({ width: 0, height: 0 }));
  if (!width || !height) return null;
  const scale = Math.min(1, COVER_WIDTH / width);
  return { ...image, width: Math.round(width * scale), height: Math.round(height * scale) };
}
