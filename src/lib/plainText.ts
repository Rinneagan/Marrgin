import { parseSection, splitSections, type BlockType } from "./studioBlocks";
import { stripInline } from "./inlineText";

type Written = { content?: string; mode?: string };

// The words of each section of a prose piece, without the marks that set headings, lists and links.
// Pictures and dividers have no words of their own, so they are left out.
export function getProseSections(content: string): { type: BlockType; text: string }[] {
  return splitSections(content)
    .filter(section => section.trim())
    .map(parseSection)
    .filter(({ type }) => type !== "image" && type !== "divider")
    .map(({ type, content, meta }) => ({
      type,
      text: stripInline(meta?.rows ? meta.rows.map(row => row.join(", ")).join("\n") : content),
    }));
}

// A piece as plain text, for excerpts. Poems are never marked up, so they come back as written.
export function getPlainText({ content = "", mode }: Written): string {
  if (!mode || mode === "poetry") return content;
  return getProseSections(content).map(({ text }) => text).join("\n\n");
}
