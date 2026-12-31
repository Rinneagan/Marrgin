import type { Piece } from "@/lib/db";
import { makeImagePdf, PdfLink, PdfPage } from "@/lib/imagePdf";
import { PoemPaper, paperPicture } from "@/lib/poemPapers";
import { canQuote, getPassages, Passage } from "@/lib/quoteCard";
import { AUTHOR_NAME, SITE_HOST, SITE_URL } from "@/lib/site";

const INKS = {
  light: { ink: "#FFF8EC", muted: "#F1E9DC", mark: "rgba(255, 255, 255, 0.13)" },
  dark: { ink: "#211B18", muted: "#352D28", mark: "rgba(33, 27, 24, 0.13)" },
};
type Ink = (typeof INKS)["light"];

// Held back until the author has checked who wrote it: Temporary Things
const NOT_DOWNLOADABLE = new Set(["kKLZNVQ3Or4B3b7gAvrI"]);

export function canDownloadPoem(piece: Piece): boolean {
  return (!piece.mode || piece.mode === "poetry") && canQuote(piece) && !NOT_DOWNLOADABLE.has(piece.id);
}

// A4 at 150 dots an inch
const WIDTH = 1240;
const HEIGHT = 1754;
const MARGIN = 130;
const TEXT_WIDTH = WIDTH - MARGIN * 2;
const TOP = 170;
const BOTTOM = HEIGHT - 230;

const MAX_SIZE = 40;
const MIN_SIZE = 29;
const LINE_HEIGHT = 1.42;
const STANZA_GAP = 0.75;
const TITLE_SIZE = 74;
const TITLE_LINE = 80;
const TITLE_GAP = 62;

const FONT = "Marrgin, serif";
const SITE_NAME = "MARRGIN";

type Row = { text: string; indent: number; gap: number; isBroken: boolean };
type Layout = { size: number; left: number; titleLines: string[]; pages: Row[][] };

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, hang: number): string[] {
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

// Where a page may end, from best to worst: between stanzas, then inside one but never leaving
// a single line behind, or parting the halves of a line that had to wrap.
function splitPages(rows: Row[], size: number, titleHeight: number): Row[][] {
  const step = size * LINE_HEIGHT;
  const pages: Row[][] = [];
  let start = 0;
  while (start < rows.length) {
    const room = BOTTOM - TOP - (pages.length ? 0 : titleHeight);
    let height = 0;
    let end = start;
    while (end < rows.length) {
      const next = step + (end > start ? rows[end].gap : 0);
      if (height + next > room) break;
      height += next;
      end++;
    }
    if (end < rows.length) {
      const startsStanza = (i: number) => rows[i].gap > 0;
      let stanza = end;
      while (stanza > start && !startsStanza(stanza)) stanza--;
      if (stanza - start >= (end - start) * 0.6) {
        end = stanza;
      } else {
        let cut = end;
        while (
          cut > start + 1 &&
          (rows[cut].isBroken || startsStanza(cut - 1) || cut + 1 === rows.length || startsStanza(cut + 1))
        )
          cut--;
        if (cut > start + 1) end = cut;
      }
    }
    end = Math.max(end, start + 1);
    pages.push(rows.slice(start, end));
    start = end;
  }
  return pages;
}

function layOutAt(ctx: CanvasRenderingContext2D, passages: Passage[], titleLines: string[], size: number) {
  ctx.font = `400 ${size}px ${FONT}`;
  const hang = size * 1.2;
  const rows = passages.flatMap((passage, i) =>
    wrap(ctx, passage.text, TEXT_WIDTH, hang).map((text, n) => ({
      text,
      indent: n ? hang : 0,
      gap: !n && i > 0 && passage.newBlock ? size * LINE_HEIGHT * STANZA_GAP : 0,
      isBroken: n > 0,
    }))
  );
  const widest = Math.max(...rows.map((row) => row.indent + ctx.measureText(row.text).width));
  const pages = splitPages(rows, size, titleLines.length * TITLE_LINE + TITLE_GAP);
  return { size, left: Math.max(MARGIN, (WIDTH - widest) / 2), titleLines, pages, broken: rows.filter((row) => row.isBroken).length };
}

// The fewest pages first, then the fewest broken lines, then the largest letters
function layOut(ctx: CanvasRenderingContext2D, passages: Passage[], title: string): Layout {
  ctx.font = `400 ${TITLE_SIZE}px ${FONT}`;
  const titleLines = wrap(ctx, title, TEXT_WIDTH, 0);
  let best = layOutAt(ctx, passages, titleLines, MAX_SIZE);
  for (let size = MAX_SIZE - 1; size >= MIN_SIZE; size--) {
    const next = layOutAt(ctx, passages, titleLines, size);
    if (next.pages.length < best.pages.length || (next.pages.length === best.pages.length && next.broken < best.broken)) best = next;
  }
  return best;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The background could not be loaded"));
    image.src = src;
  });
}

// The name runs across the whole page, over the words, so it can't be cropped away
function drawWatermark(ctx: CanvasRenderingContext2D, colour: string) {
  ctx.save();
  ctx.translate(WIDTH / 2, HEIGHT / 2);
  ctx.rotate(-Math.PI / 6);
  ctx.fillStyle = colour;
  ctx.font = `400 58px ${FONT}`;
  const step = ctx.measureText(AUTHOR_NAME).width + 110;
  for (let row = -7; row <= 7; row++) {
    for (let column = -4; column <= 4; column++) {
      ctx.fillText(AUTHOR_NAME, column * step + (row % 2 ? step / 2 : 0), row * 190);
    }
  }
  ctx.restore();
}

// Marrgin on the left, the author on the right. Returns the part that opens the site.
function drawFooter(ctx: CanvasRenderingContext2D, { ink, muted }: Ink, left: number, pageNumber: string): PdfLink {
  const nameLine = HEIGHT - 128;
  const smallLine = HEIGHT - 86;
  ctx.fillStyle = ink;
  ctx.font = `400 42px ${FONT}`;
  ctx.fillText(SITE_NAME, left, nameLine);
  ctx.textAlign = "right";
  ctx.fillText(AUTHOR_NAME, WIDTH - left, nameLine);
  ctx.fillStyle = muted;
  ctx.font = `400 28px ${FONT}`;
  ctx.fillText(pageNumber, WIDTH - left, smallLine);
  ctx.textAlign = "left";
  ctx.fillText(SITE_HOST, left, smallLine);
  const width = ctx.measureText(SITE_HOST).width;
  ctx.fillRect(left, smallLine + 8, width, 2);
  return { url: SITE_URL, x: left - 20, y: nameLine - 55, width: width + 40, height: 125 };
}

async function toJpeg(canvas: HTMLCanvasElement): Promise<PdfPage> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
  if (!blob) throw new Error("The page could not be made");
  return { jpeg: new Uint8Array(await blob.arrayBuffer()), width: canvas.width, height: canvas.height };
}

type OpenPoem = { title: string; pageCount: number; drawPage: (ctx: CanvasRenderingContext2D, page: number) => PdfLink };

// Loads the fonts and background and sets the poem out on its pages, ready to be drawn
async function openPoem(piece: Piece, paper: PoemPaper): Promise<OpenPoem> {
  if (!canDownloadPoem(piece)) throw new Error("This piece can't be downloaded");
  const title = piece.title?.trim() || "Untitled";
  const passages = getPassages(piece);
  if (passages.length === 0) throw new Error("This poem has no words yet");

  // The text decides which character sets are fetched, such as Twi letters
  const text = `${AUTHOR_NAME} ${SITE_NAME} ${SITE_HOST} ${title} ${passages.map((passage) => passage.text).join(" ")}`;
  const [background] = await Promise.all([loadImage(paperPicture(paper)), document.fonts.load(`400 48px ${FONT}`, text)]);

  const { size, left, titleLines, pages } = layOut(getContext(document.createElement("canvas")), passages, title);
  // In line with the poem, unless its lines are too short to fit both names under
  const footerLeft = Math.min(left, 300);
  const ink = INKS[paper.ink];

  const drawPage = (ctx: CanvasRenderingContext2D, page: number) => {
    ctx.drawImage(background, 0, 0, WIDTH, HEIGHT);

    let y = TOP;
    ctx.fillStyle = ink.ink;
    if (page === 0) {
      ctx.font = `400 ${TITLE_SIZE}px ${FONT}`;
      for (const line of titleLines) {
        ctx.fillText(line, left, y + TITLE_SIZE * 0.8);
        y += TITLE_LINE;
      }
      y += TITLE_GAP;
    }
    ctx.font = `400 ${size}px ${FONT}`;
    pages[page].forEach((row, n) => {
      if (n > 0) y += row.gap;
      ctx.fillText(row.text, left + row.indent, y + size);
      y += size * LINE_HEIGHT;
    });

    drawWatermark(ctx, ink.mark);
    return drawFooter(ctx, ink, footerLeft, pages.length > 1 ? `${page + 1} of ${pages.length}` : "");
  };
  return { title, pageCount: pages.length, drawPage };
}

function getContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("The page could not be made");
  return ctx;
}

// Gets the first page ready, then hands back the step that draws it, so a slow one can be dropped
export async function preparePreview(piece: Piece, paper: PoemPaper): Promise<(canvas: HTMLCanvasElement) => void> {
  const { drawPage } = await openPoem(piece, paper);
  return (canvas) => {
    drawPage(getContext(canvas), 0);
  };
}

export async function makePoemPdf(piece: Piece, paper: PoemPaper): Promise<Blob> {
  const { title, pageCount, drawPage } = await openPoem(piece, paper);
  const canvas = document.createElement("canvas");
  const ctx = getContext(canvas);
  const pictures: PdfPage[] = [];
  for (let page = 0; page < pageCount; page++) {
    const link = drawPage(ctx, page);
    pictures.push({ ...(await toJpeg(canvas)), link });
  }
  return makeImagePdf(pictures, { title, author: AUTHOR_NAME });
}
