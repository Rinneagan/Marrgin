import { db, auth } from "./firebase";
import { assertPieceDraftExists, deleteReadingParts, EditorialMode, getPoemById, PieceReading } from "./db";
import { Bytes, collection, deleteField, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

// Recordings are kept in the private editorial workspace, which only the admin can read. Visitors
// get them from /reading/[id], which checks that the piece is public first.

export const MAX_READING_SECONDS = 10 * 60;
const MP3_KBPS = 96;
const PART_BYTES = 900_000; // Firestore documents hold just under 1 MiB
const ENCODE_BLOCK = 1152 * 40;

const partsOf = (pieceId: string) => collection(db, "editorialWorkspaces", pieceId, "readings");
const partId = (version: string, index: number) => `${version}_${index}`;

// Browsers record in different formats, and some can't play each other's. MP3 plays everywhere.
export async function toMp3(source: Blob): Promise<{ mp3: Blob; seconds: number }> {
  const context = new AudioContext({ sampleRate: 44100 });
  let audio: AudioBuffer;
  try {
    audio = await context.decodeAudioData(await source.arrayBuffer());
  } finally {
    context.close();
  }
  if (audio.duration > MAX_READING_SECONDS + 5) {
    throw new Error(`Readings can be up to ${MAX_READING_SECONDS / 60} minutes long.`);
  }

  const { Mp3Encoder } = await import("@breezystack/lamejs");
  const encoder = new Mp3Encoder(1, audio.sampleRate, MP3_KBPS);
  const channels = Array.from({ length: audio.numberOfChannels }, (_, c) => audio.getChannelData(c));
  const output: BlobPart[] = [];

  for (let start = 0; start < audio.length; start += ENCODE_BLOCK) {
    const samples = new Int16Array(Math.min(ENCODE_BLOCK, audio.length - start));
    for (let i = 0; i < samples.length; i++) {
      let mixed = 0;
      for (const channel of channels) mixed += channel[start + i];
      samples[i] = Math.max(-1, Math.min(1, mixed / channels.length)) * 32767;
    }
    output.push(new Uint8Array(encoder.encodeBuffer(samples)));
    // Let the page breathe between blocks
    await new Promise((resolve) => setTimeout(resolve));
  }
  output.push(new Uint8Array(encoder.flush()));
  return { mp3: new Blob(output, { type: "audio/mpeg" }), seconds: audio.duration };
}

export async function getReading(pieceId: string): Promise<PieceReading | null> {
  return (await getPoemById(pieceId, true))?.reading || null;
}

// Admin only: loads the recording straight from the workspace, so drafts can be checked too
export async function loadReading(pieceId: string, reading: PieceReading): Promise<Blob> {
  const parts = await Promise.all(
    Array.from({ length: reading.parts }, (_, i) => getDoc(doc(partsOf(pieceId), partId(reading.version, i))))
  );
  if (parts.some((part) => !part.exists())) throw new Error("Part of the recording is missing.");
  return new Blob(
    parts.map((part) => (part.data()!.data as Bytes).toUint8Array() as Uint8Array<ArrayBuffer>),
    { type: "audio/mpeg" }
  );
}

export async function saveReading(pieceId: string, mode: EditorialMode, mp3: Blob, seconds: number): Promise<PieceReading> {
  // The piece may be too new to have been saved. It must exist as a draft before it gets a reading,
  // because a piece without a status counts as published.
  await assertPieceDraftExists(pieceId, mode, auth.currentUser?.uid, auth.currentUser?.displayName || "Author");

  const bytes = new Uint8Array(await mp3.arrayBuffer());
  const version = Date.now().toString(36);
  const parts = Math.ceil(bytes.length / PART_BYTES);
  for (let i = 0; i < parts; i++) {
    const data = Bytes.fromUint8Array(bytes.slice(i * PART_BYTES, (i + 1) * PART_BYTES));
    await setDoc(doc(partsOf(pieceId), partId(version, i)), { version, data });
  }

  // Only now do readers switch over, so a failed upload never breaks the reading they have
  const reading: PieceReading = { version, seconds: Math.round(seconds), size: bytes.length, partSize: PART_BYTES, parts };
  await updateDoc(doc(db, "poems", pieceId), { reading });
  await deleteReadingParts(pieceId, version).catch((e) => console.error("Old recording not cleaned up:", e));
  return reading;
}

export async function removeReading(pieceId: string) {
  await updateDoc(doc(db, "poems", pieceId), { reading: deleteField() });
  await deleteReadingParts(pieceId);
}

export function formatTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}
