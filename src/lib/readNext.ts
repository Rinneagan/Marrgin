import type { Piece } from "@/lib/db";

const getTopics = (piece: Piece) =>
  new Set([...(piece.tags || []), ...(piece.location || "").split(",")].map(t => t.trim().toLowerCase()).filter(Boolean));

// Picks the piece to suggest after `current`. `published` is newest first, as getAllPoems returns it.
// Most shared tags or places wins, then the same kind of piece. Ties go to the next older piece,
// wrapping round to the newest, so following the suggestions leads through the archive.
// Pieces already opened on this visit only come up again once there is nothing else left.
export function pickReadNext(current: Piece, published: Piece[], openedIds: ReadonlySet<string>): Piece | null {
  const position = published.findIndex(p => p.id === current.id);
  const others = [...published.slice(position + 1), ...published.slice(0, Math.max(position, 0))];
  const unopened = others.filter(p => !openedIds.has(p.id));

  const topics = getTopics(current);
  const mode = current.mode || "poetry";
  const score = (piece: Piece) => {
    const shared = [...getTopics(piece)].filter(t => topics.has(t)).length;
    return shared * 2 + ((piece.mode || "poetry") === mode ? 1 : 0);
  };

  return (unopened.length ? unopened : others).reduce<Piece | null>(
    (best, piece) => (!best || score(piece) > score(best) ? piece : best),
    null
  );
}
