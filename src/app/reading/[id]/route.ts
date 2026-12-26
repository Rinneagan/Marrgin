import { NextResponse } from "next/server";
import { restGetPublicPiece, restGetReadingPart } from "@/lib/serverFirestoreRest";

const notFound = () => new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

// Plays the author's recording of a public piece. The piece is looked up as an anonymous visitor,
// so the database rules themselves keep recordings of drafts and vaulted pieces private.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const reading = (await restGetPublicPiece(id).catch(() => null))?.reading;
  if (!reading?.version || !reading.parts || !reading.size) return notFound();
  const { version, size, partSize } = reading;

  // Safari refuses audio from servers that can't send just the byte range it asks for
  let start = 0;
  let end = size - 1;
  const range = req.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  const isRange = Boolean(range && (range[1] || range[2]));
  if (range && isRange) {
    if (range[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(end, Number(range[2]));
    } else {
      start = Math.max(0, size - Number(range[2]));
    }
    if (start > end) {
      return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    }
  }

  // Parts are fetched as the listener's browser takes them, so playback starts after the first one
  const lastPart = Math.floor(end / partSize);
  let index = Math.floor(start / partSize);
  const nextPart = async () => {
    const offset = index * partSize;
    const part = await restGetReadingPart(id, version, index);
    index++;
    return new Uint8Array(part.subarray(Math.max(0, start - offset), end + 1 - offset));
  };

  let first: Uint8Array;
  try {
    first = await nextPart();
  } catch (error) {
    console.error("Reading not available:", error);
    return new NextResponse("Reading not available", { status: 502, headers: { "Cache-Control": "no-store" } });
  }

  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(first);
      if (index > lastPart) controller.close();
    },
    async pull(controller) {
      controller.enqueue(await nextPart());
      if (index > lastPart) controller.close();
    },
  });

  return new NextResponse(body, {
    status: isRange ? 206 : 200,
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
      ...(isRange ? { "Content-Range": `bytes ${start}-${end}/${size}` } : {}),
      // Never kept on the CDN: unpublishing a piece must silence its recording at once
      "Cache-Control": "private, max-age=300",
    },
  });
}
