import type { Piece } from "./db";

const getTopics = (piece: Piece) =>
  new Set([...(piece.tags || []), ...(piece.location || "").split(",")].map(t => t.trim().toLowerCase()).filter(Boolean));

const getKind = (piece: Piece) => piece.mode || "poetry";

// How close two kinds of piece are: the same kind, then prose with prose, then a poem with prose
const getKindMatch = (a: Piece, b: Piece) => {
  if (getKind(a) === getKind(b)) return 2;
  return getKind(a) !== "poetry" && getKind(b) !== "poetry" ? 1 : 0;
};

// Picks the piece to suggest after `current`. `published` is newest first, as getAllPoems returns it.
// Most shared tags or places wins, then the closest kind of piece, then the most recent.
// Pieces already opened on this visit only come up again once there is nothing else left,
// so following the suggestions still leads through the archive.
export function pickReadNext(current: Piece, published: Piece[], openedIds: ReadonlySet<string>): Piece | null {
  const others = published.filter(p => p.id !== current.id);
  const unopened = others.filter(p => !openedIds.has(p.id));

  const topics = getTopics(current);
  const score = (piece: Piece) => {
    const shared = [...getTopics(piece)].filter(t => topics.has(t)).length;
    return shared * 3 + getKindMatch(current, piece);
  };

  return (unopened.length ? unopened : others).reduce<Piece | null>(
    (best, piece) => (!best || score(piece) > score(best) ? piece : best),
    null
  );
}
