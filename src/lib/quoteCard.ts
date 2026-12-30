import type { Piece } from "@/lib/db";
import { getProseSections } from "@/lib/plainText";
import { AUTHOR_NAME, SITE_HOST } from "@/lib/site";

// A line of a poem, or a sentence of prose. `newBlock` marks the start of a stanza or paragraph.
export type Passage = { text: string; newBlock: boolean };

export type Quote = { piece: Piece; passages: Passage[] };

export type CardShape = "story" | "post";
export type CardTone = "dark" | "light";

// Published pieces the author keeps off quote cards: The Silt in the Channel
const NOT_QUOTABLE = new Set(["RKG5OhRORojrmvj5muy2"]);

// Drafts, vaulted and unpublished pieces must never become a picture
export function canQuote(piece: Piece): boolean {
  return piece.status === "published" && !piece.isVaulted && !NOT_QUOTABLE.has(piece.id);
}

function splitSentences(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return Array.from(new Intl.Segmenter("en", { granularity: "sentence" }).segment(text), (s) => s.segment.trim());
  }
  return (text.match(/[^.!?…]+(?:[.!?…]+["'”’)]*|$)/g) || [text]).map((s) => s.trim());
}

// Everything in a piece a reader can quote, in reading order
export function getPassages(piece: Piece): Passage[] {
  const isPoem = !piece.mode || piece.mode === "poetry";
  let source = piece.content || "";
  if (piece.isScrapbook) {
    source = (piece.scrapbookElements || []).map((element) => element.text).join("\n\n");
  } else if (piece.mode === "field-note") {
    source = [piece.observation, piece.finding, piece.inference].filter(Boolean).join("\n\n") || source;
  }

  const text = source.replace(/<\/?fold>/g, "");
  const blocks = isPoem
    ? text
        .replace(/\r\n/g, "\n")
        .split(/\n\s*\n/)
        .map((block) => block.trim().split("\n"))
    : getProseSections(text)
        // Headings label the text around them, and a table's cells mean little on their own
        .filter(({ type }) => type !== "heading2" && type !== "heading3" && type !== "table")
        .map(({ type, text }) =>
          type === "bullet-list" || type === "numbered-list"
            ? text.split("\n")
            : splitSentences(text.replace(/\s+/g, " ").trim())
        );

  return blocks
    .flatMap((texts) =>
      texts
        .map((text) => text.trim())
        .filter(Boolean)
        .map((text, i) => ({ text, newBlock: i === 0 }))
    );
}

const WIDTH = 1080;
const HEIGHT: Record<CardShape, number> = { story: 1920, post: 1350 };
// WhatsApp and Instagram cover the top and bottom of a status with their own controls
const SAFE_TOP: Record<CardShape, number> = { story: 250, post: 110 };
const SAFE_BOTTOM: Record<CardShape, number> = { story: 330, post: 110 };

const TONES: Record<CardTone, { paper: string; ink: string; muted: string; rule: string }> = {
  dark: { paper: "#050505", ink: "#F4ECDF", muted: "#A79F92", rule: "#3A3631" },
  light: { paper: "#FDFBF7", ink: "#111111", muted: "#6B665E", rule: "#D9D2C5" },
};

// The quote sits beside a ruled margin, like a page of an exercise book
const MARGIN_RULE_X = 136;
const TEXT_X = 184;
const TEXT_WIDTH = WIDTH - TEXT_X - 60;

const LINE_HEIGHT = 1.28;
const BLOCK_GAP = 0.55;
const MAX_SIZE = 96;
const MIN_SIZE = 44;
// Above this size a poem is set smaller before any of its lines is broken
const MIN_UNBROKEN_SIZE = 48;

const CREDIT_GAP = 76;
const NAME_SIZE = 50;
const TITLE_SIZE = 42;
const TITLE_LINE = 50;
const HOST_SIZE = 34;

// Only the site's own font. The variable also names a stand-in that uses a font installed on the
// device, and loading that one fails on phones without it.
function cardFont() {
  const styles = getComputedStyle(document.documentElement);
  const [family] = styles.getPropertyValue("--font-cormorant").split(",");
  const [twiLetters] = styles.getPropertyValue("--font-twi-letters").split(",");
  return [twiLetters, family, "serif"].map((name) => name.trim()).filter(Boolean).join(", ");
}

// The text decides which character sets are fetched, such as accented letters
export async function loadCardFonts({ piece, passages }: Quote): Promise<void> {
  const family = cardFont();
  const text = `${AUTHOR_NAME} ${piece.title} ${passages.map((passage) => passage.text).join(" ")}`;
  await Promise.all(["500", "600", "italic 500"].map((style) => document.fonts.load(`${style} 48px ${family}`, text)));
}

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, hang = 0): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const longer = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(longer).width > width - (lines.length ? hang : 0)) {
      lines.push(line);
      line = word;
    } else {
      line = longer;
    }
  }
  return [...lines, line];
}

type Row = { text: string; x: number; y: number };
type Layout = { size: number; rows: Row[]; height: number; titleLines: string[] };

// The largest setting of the quote that fits the picture, or null when it is too long
function layOut(ctx: CanvasRenderingContext2D, passages: Passage[], title: string, isPoem: boolean, shape: CardShape): Layout | null {
  const family = cardFont();
  ctx.font = `italic 500 ${TITLE_SIZE}px ${family}`;
  const titleLines = wrap(ctx, title, TEXT_WIDTH);
  const creditHeight = CREDIT_GAP + NAME_SIZE + titleLines.length * TITLE_LINE + HOST_SIZE + 24;
  const room = HEIGHT[shape] - SAFE_TOP[shape] - SAFE_BOTTOM[shape] - creditHeight;

  // A poem's lines stay whole; prose flows on as paragraphs
  const blocks: Passage[] = [];
  passages.forEach((passage, i) => {
    if (isPoem || i === 0 || passage.newBlock) blocks.push({ ...passage });
    else blocks[blocks.length - 1].text += ` ${passage.text}`;
  });

  let broken: Layout | null = null;
  for (let size = MAX_SIZE; size >= MIN_SIZE; size -= 2) {
    ctx.font = `500 ${size}px ${family}`;
    const hang = isPoem ? size * 0.8 : 0;
    const rows: Row[] = [];
    let y = 0;
    let isBroken = false;
    let isTooWide = false;
    blocks.forEach((block, i) => {
      if (i > 0 && block.newBlock) y += size * LINE_HEIGHT * BLOCK_GAP;
      const lines = wrap(ctx, block.text, TEXT_WIDTH, hang);
      if (lines.length > 1) isBroken = true;
      lines.forEach((text, n) => {
        const indent = n ? hang : 0;
        if (ctx.measureText(text).width > TEXT_WIDTH - indent) isTooWide = true;
        rows.push({ text, x: TEXT_X + indent, y });
        y += size * LINE_HEIGHT;
      });
    });
    if (isTooWide || y > room) continue;

    const layout = { size, rows, height: y + creditHeight, titleLines };
    if (!isPoem || !isBroken) return layout;
    broken = broken || layout;
    if (size <= MIN_UNBROKEN_SIZE) break;
  }
  return broken;
}

function layOutQuote(ctx: CanvasRenderingContext2D, { piece, passages }: Quote, shape: CardShape) {
  const isPoem = !piece.mode || piece.mode === "poetry";
  return layOut(ctx, passages, piece.title?.trim() || "Untitled", isPoem, shape);
}

// Whether the quote is short enough to read in either shape. Call after loadCardFonts.
export function fitsCard(quote: Quote): boolean {
  const ctx = document.createElement("canvas").getContext("2d");
  return !!ctx && !!layOutQuote(ctx, quote, "post");
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

export async function drawQuoteCard(quote: Quote, shape: CardShape, tone: CardTone): Promise<Blob> {
  if (!canQuote(quote.piece)) throw new Error("This piece can't be quoted");
  const [logo] = await Promise.all([loadImage("/icon.png"), loadCardFonts(quote)]);

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT[shape];
  const ctx = canvas.getContext("2d");
  const layout = ctx && layOutQuote(ctx, quote, shape);
  if (!ctx || !layout) throw new Error("The quote does not fit the picture");

  const { paper, ink, muted, rule } = TONES[tone];
  const family = cardFont();
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = rule;
  ctx.fillRect(MARGIN_RULE_X, 0, 2, canvas.height);

  const room = canvas.height - SAFE_TOP[shape] - SAFE_BOTTOM[shape];
  const top = SAFE_TOP[shape] + (room - layout.height) / 2;

  ctx.fillStyle = ink;
  ctx.font = `500 ${layout.size}px ${family}`;
  for (const row of layout.rows) ctx.fillText(row.text, row.x, top + row.y + layout.size);

  const quoteHeight = layout.height - (CREDIT_GAP + NAME_SIZE + layout.titleLines.length * TITLE_LINE + HOST_SIZE + 24);
  let y = top + quoteHeight + CREDIT_GAP + NAME_SIZE * 0.75;
  if (logo) ctx.drawImage(logo, 32, y - NAME_SIZE * 0.75, 76, 76);
  ctx.font = `600 ${NAME_SIZE}px ${family}`;
  ctx.fillText(AUTHOR_NAME, TEXT_X, y);
  ctx.font = `italic 500 ${TITLE_SIZE}px ${family}`;
  for (const line of layout.titleLines) {
    y += TITLE_LINE;
    ctx.fillText(line, TEXT_X, y);
  }
  ctx.fillStyle = muted;
  ctx.font = `500 ${HOST_SIZE}px ${family}`;
  ctx.fillText(SITE_HOST, TEXT_X, y + HOST_SIZE + 20);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The picture could not be made"))), "image/png")
  );
}
