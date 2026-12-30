"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Share2 } from "lucide-react";
import { countReader } from "@/lib/readerCount";
import { SITE_URL } from "@/lib/site";

// Loads the share image once so the site has it ready when the other app asks for it a moment later
function warmShareImage() {
  const image = document.querySelector<HTMLMetaElement>('meta[property="og:image"]')?.content;
  if (image?.startsWith(`${SITE_URL}/cover/`)) fetch(image, { mode: "no-cors" }).catch(() => {});
}

// Phones and tablets open their own share menu (WhatsApp, Messages and so on). Computers copy the link.
export default function ShareButton({ pieceId, title }: { pieceId: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const share = async () => {
    const url = `${SITE_URL}/read/${pieceId}`;
    warmShareImage();

    if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
        countReader(pieceId, "share");
        return;
      } catch (error) {
        // Closing the share menu is not a failure
        if ((error as Error).name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      countReader(pieceId, "share");
      setCopied(true);
      clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      // Some in-app browsers block copying, so show the link to copy by hand
      window.prompt("Copy this link to share the piece:", url);
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:border-accent transition-colors font-sans text-sm font-medium"
    >
      {copied ? <Check size={16} /> : <Share2 size={16} />}
      <span aria-live="polite">{copied ? "Link copied" : "Share"}</span>
    </button>
  );
}
