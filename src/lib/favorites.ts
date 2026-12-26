// The collection of favorite poems by other writers. Change the title here and it changes everywhere.
export const FAVORITES_TITLE = "My Favorite Poems";
export const FAVORITES_PATH = "/favorites";

export interface FavoritePoem {
  id: string;
  title: string;
  poet: string;
  poetDied: number | null;
  source: string; // The book it comes from
  firstPublished: number | null;
  translator: string;
  translatorDied: number | null;
  showing: "whole" | "excerpt";
  text: string;
  link: string; // Where to read the rest
  permission: string; // Who allowed a poem still in copyright to appear whole
  note: string; // Why it's here, in the author's own words
}

export const MAX_EXCERPT_LINES = 6;
export const MAX_EXCERPT_WORDS = 80;

const LIFE_PLUS = 70; // Ghana's Copyright Act, 2005, and most other countries
const US_TERM = 95; // The site is served from the United States, which counts from publication

export const newFavorite = (): FavoritePoem => ({
  id: crypto.randomUUID(),
  title: "",
  poet: "",
  poetDied: null,
  source: "",
  firstPublished: null,
  translator: "",
  translatorDied: null,
  showing: "excerpt",
  text: "",
  link: "",
  permission: "",
  note: "",
});

// Rights last until the end of the final year, so the year itself still counts as protected.
export const isOutOfCopyright = (poem: FavoritePoem, year = new Date().getFullYear()): boolean => {
  const { poetDied, firstPublished, translator, translatorDied } = poem;
  if (!poetDied || !firstPublished) return false;
  if (translator.trim() && !(translatorDied && year > translatorDied + LIFE_PLUS)) return false;
  return year > poetDied + LIFE_PLUS && year > firstPublished + US_TERM;
};

export const isWebLink = (link: string) => /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(link);

// What has to be fixed before readers may see a poem, or null when it's ready.
export const favoriteProblem = (poem: FavoritePoem): string | null => {
  if (!poem.title.trim()) return "Add the poem's title.";
  if (!poem.poet.trim()) return "Add the poet's name.";
  if (!poem.text.trim()) return "Paste the poem, or a few lines of it.";
  if (poem.link && !isWebLink(poem.link)) return "The link should start with https://";

  if (poem.showing === "whole") {
    if (isOutOfCopyright(poem) || poem.permission.trim()) return null;
    return "This poem may still be in copyright. Show a few lines instead, or say who gave you permission.";
  }

  const lines = poem.text.split("\n").filter(line => line.trim()).length;
  const words = poem.text.trim().split(/\s+/).length;
  if (lines > MAX_EXCERPT_LINES || words > MAX_EXCERPT_WORDS) {
    return `Keep it to ${MAX_EXCERPT_LINES} lines and ${MAX_EXCERPT_WORDS} words. This has ${lines} and ${words}.`;
  }
  if (!poem.link) return "Add a link to where readers can find the full poem.";
  return null;
};
