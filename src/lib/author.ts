export const AUTHOR_NAME = "Ebenezer Essel";

// Older pieces and profiles were saved under sign-in names taken from an email address
const SIGN_IN_NAMES = ["ebenezer.k.b.essel", "ebenezeressel99"];

export const bylineName = (name?: string): string | undefined =>
  name && SIGN_IN_NAMES.includes(name) ? AUTHOR_NAME : name;
