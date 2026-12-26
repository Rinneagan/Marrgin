"use client";

import { useEffect, useState } from "react";
import { getAllPoems, Piece } from "./db";

// A typed tag such as "water security" reads as "Water Security" on a button; mixed case is left as written.
const topicLabel = (raw: string) =>
  raw === raw.toLowerCase() ? raw.replace(/(^|[\s-])\p{L}/gu, c => c.toUpperCase()) : raw;

const pieceTopics = (piece: Piece) =>
  [...(piece.tags || []), ...(piece.location || "").split(",")].map(t => t.trim()).filter(Boolean);

export const pieceMatchesTopic = (piece: Piece, topic: string) => {
  const target = topic.trim().toLowerCase();
  return Boolean(
    piece.tags?.some(t => t.trim().toLowerCase() === target) ||
    piece.location?.toLowerCase().includes(target)
  );
};

// Topics come from the tags and places on the pieces themselves, so every one of them leads somewhere.
// The most used come first.
export const getTopics = (pieces: Piece[]): string[] => {
  const labels = new Map<string, string>();
  pieces.flatMap(pieceTopics).forEach(topic => {
    const key = topic.toLowerCase();
    if (!labels.has(key)) labels.set(key, topicLabel(topic));
  });
  return Array.from(labels.values())
    .map(label => ({ label, count: pieces.filter(p => pieceMatchesTopic(p, label)).length }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .map(t => t.label);
};

// Shared so the sidebar and the home page don't each download the archive.
let publishedTopics: Promise<string[]> | null = null;

export const usePublishedTopics = (limitCount = 8) => {
  const [topics, setTopics] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    publishedTopics ??= getAllPoems().then(getTopics);
    publishedTopics
      .then(all => active && setTopics(all.slice(0, limitCount)))
      .catch(error => {
        publishedTopics = null;
        console.error("Failed to load topics:", error);
      });
    return () => { active = false; };
  }, [limitCount]);

  return topics;
};
