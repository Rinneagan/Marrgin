import type { Piece } from "@/lib/db";

// Picks a random piece other than the one already open. `published` comes from getAllPoems, which
// already leaves out drafts and vaulted pieces; the test pieces in the database have ids starting "test_".
// Pieces in `seenIds` only come up again once every other piece has had a turn.
export function pickSurprise(
  published: Piece[],
  currentId: string | null,
  seenIds: ReadonlySet<string>,
  random: () => number = Math.random
): Piece | null {
  const others = published.filter(p => p.id !== currentId && !p.id.startsWith("test_"));
  const unseen = others.filter(p => !seenIds.has(p.id));
  const pool = unseen.length ? unseen : others;
  return pool[Math.floor(random() * pool.length)] ?? null;
}
