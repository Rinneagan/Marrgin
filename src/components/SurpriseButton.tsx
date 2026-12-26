"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Shuffle } from "lucide-react";
import { getPublishedOnce } from "@/lib/sections";
import { pickSurprise } from "@/lib/surprise";

// Kept for the visit, so repeated taps go through the archive before anything comes up twice
const seenIds = new Set<string>();

interface SurpriseButtonProps {
  className: string;
  iconClassName?: string;
  iconSize?: number;
  showLabel?: boolean;
}

export default function SurpriseButton({ className, iconClassName = "", iconSize = 14, showLabel = true }: SurpriseButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  const openRandomPiece = async () => {
    setLoading(true);
    try {
      const currentId = pathname.match(/^\/read\/([^/]+)/)?.[1] ?? null;
      if (currentId) seenIds.add(currentId);

      const published = await getPublishedOnce();
      const piece = pickSurprise(published, currentId, seenIds);
      if (!piece) return router.push("/explore");
      if (seenIds.has(piece.id)) seenIds.clear();
      seenIds.add(piece.id);
      router.push(`/read/${piece.id}`);
    } catch (error) {
      console.error("Failed to pick a piece:", error);
      router.push("/explore");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={openRandomPiece}
      disabled={loading}
      aria-label="Surprise me: open a random piece"
      title="Open a random piece"
      className={className}
    >
      <Shuffle size={iconSize} strokeWidth={1.6} className={`shrink-0 ${loading ? "animate-pulse" : ""} ${iconClassName}`} />
      {showLabel && <span className="whitespace-nowrap">Surprise me</span>}
    </button>
  );
}
