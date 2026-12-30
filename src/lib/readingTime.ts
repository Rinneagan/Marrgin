import type { Piece } from "./db";

export function getReadingTime({ content, mode = "poetry" }: Pick<Piece, "content" | "mode">): string | null {
  if (!content) return null;
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = (count: number) => `${Math.max(1, Math.ceil(count))} min read`;

  switch (mode) {
    case "poetry":
      return minutes(content.length / 500);
    case "field-note":
      return wordCount < 60 ? "Quick read" : minutes(wordCount / 250);
    case "investigation":
    case "data-story":
      return minutes(wordCount / 200);
    default:
      return minutes(wordCount / 225);
  }
}
