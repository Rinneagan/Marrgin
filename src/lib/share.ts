import { getProseSections } from "./plainText";

type Shareable = {
  title?: string;
  subtitle?: string;
  summary?: string;
  content?: string;
  mode?: string;
};

const MAX_SUMMARY = 180;

// The line shown under the title when a piece is shared: the author's own summary or subtitle,
// otherwise the opening of the piece as plain text.
export function getShareSummary(piece: Shareable): string {
  const written = piece.summary?.trim() || piece.subtitle?.trim();
  if (written) return written;

  // Poems keep their line breaks as slashes
  const isPoem = !piece.mode || piece.mode === "poetry";
  const content = piece.content || "";
  const source = isPoem ? content : getProseSections(content).map(({ text }) => text).join("\n");

  const title = piece.title?.trim().toLowerCase();
  const lines = source
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .split("\n")
    .map((line) => line.replace(/^\s*(#{1,6}\s|>\s?|---+$)/, "").replace(/\*\*|__/g, "").trim())
    .filter(Boolean);
  if (lines[0]?.toLowerCase() === title) lines.shift();

  const text = lines.join(isPoem ? " / " : " ").replace(/\s+/g, " ");
  if (text.length <= MAX_SUMMARY) return text;
  return text.slice(0, text.lastIndexOf(" ", MAX_SUMMARY)).replace(/[\s/,;:.]+$/, "") + "…";
}
