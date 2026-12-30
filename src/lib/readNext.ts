import type { Piece } from "./db";

const REPORTING = ["investigation", "field-note", "data-story"];

const getTopics = (piece: Piece) =>
  new Set([...(piece.tags || []), ...(piece.location || "").split(",")].map(t => t.trim().toLowerCase()).filter(Boolean));

const getKind = (piece: Piece) => piece.mode || "poetry";

// Marrgin has two sides that are kept apart: reporting on the environment, and poems and essays
const isReporting = (piece: Piece) => REPORTING.includes(getKind(piece));

// Most shared tags or places wins, then the wanted kind of piece, then the most recent.
// Pieces already opened on this visit only come up again once there is nothing else left,
// so following the suggestions still leads through the archive.
const pickBest = (current: Piece, candidates: Piece[], kind: string, openedIds: ReadonlySet<string>) => {
  const unopened = candidates.filter(p => !openedIds.has(p.id));
  const topics = getTopics(current);
  const score = (piece: Piece) => {
    const shared = [...getTopics(piece)].filter(t => topics.has(t)).length;
    return shared * 2 + (getKind(piece) === kind ? 1 : 0);
  };

  return (unopened.length ? unopened : candidates).reduce<Piece | null>(
    (best, piece) => (!best || score(piece) > score(best) ? piece : best),
    null
  );
};

// Picks what to suggest after `current`. `published` is newest first, as getAllPoems returns it.
// `next` always comes from the same side of Marrgin. After reporting there is also `aside`,
// a poem (or an essay, if there are no poems) offered separately.
export function pickReadNext(
  current: Piece,
  published: Piece[],
  openedIds: ReadonlySet<string>
): { next: Piece | null; aside: Piece | null } {
  const others = published.filter(p => p.id !== current.id);
  const reporting = others.filter(isReporting);
  const writing = others.filter(p => !isReporting(p));

  if (!isReporting(current)) return { next: pickBest(current, writing, getKind(current), openedIds), aside: null };
  return {
    next: pickBest(current, reporting, getKind(current), openedIds),
    aside: pickBest(current, writing, "poetry", openedIds),
  };
}
