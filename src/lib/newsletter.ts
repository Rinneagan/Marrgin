import { SITE_URL } from "@/lib/site";
import { getShareSummary } from "@/lib/share";

// The Buttondown username that collects sign-ups and sends the emails.
// While this is empty, the sign-up form and its privacy section stay hidden.
export const BUTTONDOWN_USERNAME: string = "marrgin";

type Emailable = Parameters<typeof getShareSummary>[0] & { id: string };

// The body of the email announcing a piece, in the Markdown that Buttondown's editor accepts
export function getPieceEmail(piece: Emailable): string {
  const title = piece.title?.trim() || "Untitled";
  const summary = getShareSummary(piece);
  const link = `[Read it on Marrgin](${SITE_URL}/read/${piece.id})`;
  // Buttondown fills this in with each reader's own link
  const unsubscribe = "[Unsubscribe]({{ unsubscribe_url }})";
  return [`# ${title}`, summary, link, unsubscribe].filter(Boolean).join("\n\n");
}
