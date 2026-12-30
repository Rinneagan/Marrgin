import type { EditorialMode } from "./db";

export type BlockType = 
  | "paragraph" 
  | "heading2" 
  | "heading3" 
  | "blockquote" 
  | "poetry-stanza" 
  | "bullet-list" 
  | "numbered-list" 
  | "divider" 
  | "image" 
  | "callout"
  | "table";

export interface StudioBlock {
  id: string;
  type: BlockType;
  content: string;
  meta?: {
    caption?: string;
    alt?: string;
    url?: string;
    attribution?: string;
    rows?: string[][]; // Tables only. The first row holds the column headings.
  };
}

export function generateBlockId(): string {
  return "blk_" + Math.random().toString(36).substring(2, 9) + "_" + Date.now().toString(36);
}

export type BlockContent = Omit<StudioBlock, "id">;

const TABLE_DIVIDER = /^\|(?:\s*:?-{3,}:?\s*\|)+$/;

// Cells sit between bars. A bar or backslash typed in a cell is saved with a backslash before it.
function parseTableRow(line: string): string[] {
  const cells: string[] = [];
  let cell = "";
  for (let i = 1; i < line.length; i++) {
    if (line[i] === "\\" && i + 1 < line.length) {
      cell += line[++i];
    } else if (line[i] === "|") {
      cells.push(cell.trim());
      cell = "";
    } else {
      cell += line[i];
    }
  }
  return cells;
}

function serializeTable(rows: string[][]): string {
  if (!rows.some(row => row.some(cell => cell.trim()))) return "";
  const width = Math.max(...rows.map(row => row.length));
  const toLine = (row: string[]) =>
    `| ${Array.from({ length: width }, (_, i) =>
      (row[i] || "").replace(/\s+/g, " ").trim().replace(/[\\|]/g, "\\$&")
    ).join(" | ")} |`;
  const [head, ...body] = rows.map(toLine);
  return [head, `|${" --- |".repeat(width)}`, ...body].join("\n");
}

// Reads a section that is written as something other than a paragraph. Returns null for a paragraph.
function readMarkedSection(trimmed: string): BlockContent | null {
  if (trimmed.startsWith("### ")) {
    return { type: "heading3", content: trimmed.replace(/^###\s+/, "") };
  }

  if (trimmed.startsWith("## ")) {
    return { type: "heading2", content: trimmed.replace(/^##\s+/, "") };
  }

  if (trimmed.startsWith("> ")) {
    // Observation callout
    if (trimmed.startsWith("> 📋") || trimmed.startsWith("> **Observation:**") || trimmed.startsWith("> [Observation]")) {
      return {
        type: "callout",
        content: trimmed.replace(/^>\s*(📋\s*)?(\*\*Observation:\*\*|\[Observation\])?\s*/i, ""),
      };
    }
    // Clean the leading > from every line of a longer quote
    return { type: "blockquote", content: trimmed.split("\n").map(l => l.replace(/^>\s?/, "")).join("\n") };
  }

  if (trimmed === "---" || trimmed === "***" || trimmed === "* * *") {
    return { type: "divider", content: "---" };
  }

  // ![caption](url "description"), where the caption may itself hold a link to the photographer
  // and the description, for screen readers, is there only when the author wrote one
  const imgMatch = trimmed.match(/^!\[(.*)\]\((.*?)(?:\s+"(.*)")?\)$/);
  if (imgMatch) {
    const [, caption, url, alt = ""] = imgMatch;
    return { type: "image", content: url, meta: { caption, url, alt } };
  }

  if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
    return { type: "bullet-list", content: trimmed.split("\n").map(l => l.replace(/^[-*]\s+/, "")).join("\n") };
  }

  // Lists are always saved counting from 1, so any other number is the author's own, such as a year
  if (/^1\.\s+/.test(trimmed)) {
    return { type: "numbered-list", content: trimmed.split("\n").map(l => l.replace(/^\d+\.\s+/, "")).join("\n") };
  }

  const lines = trimmed.split("\n").map(l => l.trim());
  if (lines.length > 1 && TABLE_DIVIDER.test(lines[1]) && lines.every(l => /^\|.*\|$/.test(l))) {
    return { type: "table", content: "", meta: { rows: [lines[0], ...lines.slice(2)].map(parseTableRow) } };
  }

  return null;
}

// A paragraph that would read as a heading, list or the like is saved with a backslash in front.
const looksMarked = (text: string) => readMarkedSection(text.trim().replace(/^\\+/, "")) !== null;

const protectParagraph = (text: string) => (looksMarked(text) ? text.replace(/^\s*/, "$&\\") : text);

/** The sections of a prose piece, as separated by blank lines. Echoes are stored by position in this list. */
export const splitSections = (content: string): string[] => content.replace(/\r\n/g, "\n").split(/\n\s*\n/);

/** Reads one section of a prose piece. The Writing Desk and the published page both use this. */
export function parseSection(section: string): BlockContent {
  const trimmed = section.trim();
  if (trimmed.startsWith("\\") && looksMarked(trimmed)) {
    return { type: "paragraph", content: section.replace("\\", "") };
  }
  // Keep a paragraph's single line breaks intact
  return readMarkedSection(trimmed) ?? { type: "paragraph", content: section };
}

/** Prose about to become a poem, without the backslashes that protect its paragraphs */
export const unprotectParagraphs = (content: string, mode: EditorialMode): string =>
  mode === "poetry"
    ? content
    : splitSections(content)
        .map(section => {
          const { type, content: text } = parseSection(section);
          return type === "paragraph" ? text : section;
        })
        .join("\n\n");

/**
 * Parses raw text/markdown into an array of structured StudioBlocks.
 * Strictly preserves poetry stanzas and line-breaks.
 */
export function parseContentToBlocks(rawContent: string, mode: EditorialMode): StudioBlock[] {
  if (!rawContent || !rawContent.trim()) {
    return [
      {
        id: generateBlockId(),
        type: mode === "poetry" ? "poetry-stanza" : "paragraph",
        content: "",
      },
    ];
  }

  // Normalize CRLF to LF
  const normalized = rawContent.replace(/\r\n/g, "\n");

  // In poetry mode, split on 2 or more newlines to preserve individual stanzas
  if (mode === "poetry") {
    const rawStanzas = normalized.split(/\n\s*\n/);
    const blocks: StudioBlock[] = [];

    for (const raw of rawStanzas) {
      // Preserve intentional leading/trailing single linebreaks within the stanza
      const trimmedStanza = raw.replace(/^\n+|\n+$/g, "");
      if (trimmedStanza.length > 0) {
        blocks.push({
          id: generateBlockId(),
          type: "poetry-stanza",
          content: trimmedStanza,
        });
      }
    }

    if (blocks.length === 0) {
      blocks.push({
        id: generateBlockId(),
        type: "poetry-stanza",
        content: "",
      });
    }

    return blocks;
  }

  // Non-poetry modes (Essay, Investigation, Field Note, Data Story)
  const blocks: StudioBlock[] = splitSections(rawContent)
    .filter(section => section.trim())
    .map(section => ({ id: generateBlockId(), ...parseSection(section) }));

  if (blocks.length === 0) {
    blocks.push({
      id: generateBlockId(),
      type: "paragraph",
      content: "",
    });
  }

  return blocks;
}

/**
 * Serializes an array of StudioBlocks back into clean Markdown/text.
 * Guarantees 100% fidelity with PoemRenderer and ProseRenderer.
 */
export function serializeBlocksToContent(blocks: StudioBlock[], mode: EditorialMode): string {
  if (!blocks || blocks.length === 0) {
    return "";
  }

  if (mode === "poetry") {
    return blocks
      .map(b => b.content)
      .join("\n\n");
  }

  const sections: string[] = [];

  for (const block of blocks) {
    const trimmed = block.content.trim();

    switch (block.type) {
      case "heading2":
        if (trimmed) sections.push(`## ${trimmed}`);
        break;

      case "heading3":
        if (trimmed) sections.push(`### ${trimmed}`);
        break;

      case "blockquote":
        if (trimmed) {
          const quotedLines = trimmed.split("\n").map(l => `> ${l}`).join("\n");
          sections.push(quotedLines);
        }
        break;

      case "callout":
        if (trimmed) {
          sections.push(`> 📋 **Observation:** ${trimmed}`);
        }
        break;

      case "divider":
        sections.push("---");
        break;

      case "image":
        const imgUrl = block.meta?.url || block.content.trim();
        if (imgUrl) {
          const caption = block.meta?.caption || "";
          // "](" inside a description would read as the end of the caption
          const alt = (block.meta?.alt || "").replace(/\s+/g, " ").replace(/\]\(/g, "] (").trim();
          sections.push(`![${caption}](${imgUrl}${alt ? ` "${alt}"` : ""})`);
        }
        break;

      case "bullet-list":
        if (trimmed) {
          const formattedList = trimmed
            .split("\n")
            .filter(l => l.trim().length > 0)
            .map(l => `- ${l.trim()}`)
            .join("\n");
          if (formattedList) sections.push(formattedList);
        }
        break;

      case "numbered-list":
        if (trimmed) {
          const formattedNumbered = trimmed
            .split("\n")
            .filter(l => l.trim().length > 0)
            .map((l, i) => `${i + 1}. ${l.trim()}`)
            .join("\n");
          if (formattedNumbered) sections.push(formattedNumbered);
        }
        break;

      case "table": {
        const table = serializeTable(block.meta?.rows || []);
        if (table) sections.push(table);
        break;
      }

      case "poetry-stanza":
      case "paragraph":
      default:
        if (block.content.trim()) {
          sections.push(protectParagraph(block.content));
        }
        break;
    }
  }

  return sections.join("\n\n");
}
