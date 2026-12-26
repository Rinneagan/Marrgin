import { AUTHOR_NAME } from "./site";

// Older pieces and profiles were saved under sign-in names taken from an email address
const SIGN_IN_NAMES = ["ebenezer.k.b.essel", "ebenezeressel99"];

export const bylineName = (name?: string): string | undefined =>
  name && SIGN_IN_NAMES.includes(name) ? AUTHOR_NAME : name;

// Names found on older pieces only. "Author" is the placeholder a new draft gets before its first save.
const PIECE_NAMES = ["Author", "admin", "eternal_stanza"];

export const pieceByline = (name?: string): string | undefined =>
  name && PIECE_NAMES.includes(name) ? AUTHOR_NAME : bylineName(name);
