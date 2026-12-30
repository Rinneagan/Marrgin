// Bold, italics and links inside a line of prose. This only builds a description of the text:
// the page draws it with React, so nothing an author types can become HTML.

export type InlineNode =
  | string
  | { type: "strong" | "em"; children: InlineNode[] }
  | { type: "link"; href: string; children: InlineNode[] };

const SAFE_PROTOCOLS = ["http:", "https:", "mailto:"];

// The address to link to, or null when it is anything but a web or email address
export function getSafeHref(address: string): string | null {
  try {
    const url = new URL(address);
    return SAFE_PROTOCOLS.includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

// [text](address), where the address may hold one pair of brackets, as Wikipedia's often do
const LINK = /\[([^[\]\n]+)\]\(((?:[^\s()]|\([^\s()]*\))+)\)/;
const STRONG_EM = /\*\*\*([^\s*](?:[^*]*[^\s*])?)\*\*\*/;
const STRONG = /\*\*([^\s*](?:[\s\S]*?\S)?)\*\*/;
const EM = /\*([^\s*](?:[^*]*[^\s*])?)\*/;
const INLINE = new RegExp([LINK, STRONG_EM, STRONG, EM].map(r => r.source).join("|"), "g");

export function parseInline(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  let plainFrom = 0;
  const pattern = new RegExp(INLINE);

  for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
    const [whole, label, address, strongEm, strong, em] = match;
    let node: InlineNode | null = null;

    if (label !== undefined) {
      const href = getSafeHref(address);
      node = href && { type: "link", href, children: parseInline(label) };
    } else if (strongEm !== undefined) {
      node = { type: "strong", children: [{ type: "em", children: parseInline(strongEm) }] };
    } else if (strong !== undefined) {
      node = { type: "strong", children: parseInline(strong) };
    } else if (!/\w/.test(text[match.index - 1] || "")) {
      // An asterisk straight after a letter or number is a sum such as 5*3*2, not italics
      node = { type: "em", children: parseInline(em) };
    }

    if (!node) {
      // Leave it as typed, but still look inside it
      pattern.lastIndex = match.index + 1;
      continue;
    }
    if (match.index > plainFrom) nodes.push(text.slice(plainFrom, match.index));
    nodes.push(node);
    plainFrom = match.index + whole.length;
  }

  if (plainFrom < text.length) nodes.push(text.slice(plainFrom));
  return nodes;
}

// The words alone, for excerpts, quote cards and share previews
export function stripInline(text: string): string {
  const toText = (nodes: InlineNode[]): string =>
    nodes.map(node => (typeof node === "string" ? node : toText(node.children))).join("");
  return toText(parseInline(text));
}
