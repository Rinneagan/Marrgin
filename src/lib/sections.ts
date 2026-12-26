"use client";

import { useEffect, useState } from "react";
import { getAllPoems, Piece } from "./db";

// Sections that stay out of the menus until something is published in them.
export type OptionalSection = "field-note" | "data-story" | "beyond-the-rain";

const OPTIONAL_SECTIONS: OptionalSection[] = ["field-note", "data-story", "beyond-the-rain"];

const isInSection = (piece: Piece, section: OptionalSection) =>
  section === "beyond-the-rain" ? piece.chapter === section : piece.mode === section;

export const getEmptySections = (pieces: Piece[]): string[] =>
  OPTIONAL_SECTIONS.filter(section => !pieces.some(p => isInSection(p, section)));

// Shared so the menus and the Surprise me button don't each download the archive.
let publishedPieces: Promise<Piece[]> | null = null;

export const getPublishedOnce = () => {
  publishedPieces ??= getAllPoems().catch(error => {
    publishedPieces = null;
    throw error;
  });
  return publishedPieces;
};

let publishedEmptySections: Promise<string[]> | null = null;

// Everything optional counts as empty until the archive has loaded, so a menu never shows a link and then drops it.
export const useEmptySections = () => {
  const [empty, setEmpty] = useState<string[]>(OPTIONAL_SECTIONS);

  useEffect(() => {
    let active = true;
    publishedEmptySections ??= getPublishedOnce().then(getEmptySections);
    publishedEmptySections
      .then(sections => active && setEmpty(sections))
      .catch(error => {
        publishedEmptySections = null;
        console.error("Failed to load sections:", error);
      });
    return () => { active = false; };
  }, []);

  return empty;
};
