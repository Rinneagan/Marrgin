"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import type { Piece } from "@/lib/db";
import { makePoemPdf } from "@/lib/poemPdf";

export default function PoemPdfButton({ piece }: { piece: Piece }) {
  const [state, setState] = useState<"ready" | "making" | "failed">("ready");

  const download = async () => {
    setState("making");
    try {
      const url = URL.createObjectURL(await makePoemPdf(piece));
      const slug = (piece.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const link = document.createElement("a");
      link.href = url;
      link.download = `${slug || "poem"}-ebenezer-essel.pdf`;
      link.click();
      // Phones can still be reading the file when the click returns
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setState("ready");
    } catch (error) {
      console.error("Failed to make the PDF:", error);
      setState("failed");
    }
  };

  return (
    <button
      type="button"
      onClick={download}
      disabled={state === "making"}
      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all bg-white/40 dark:bg-black/20 border border-gray-200 dark:border-gray-800 text-gray-600 hover:text-black dark:hover:text-white disabled:opacity-50 text-sm font-medium"
    >
      <Download size={15} />
      <span aria-live="polite">
        {state === "making" ? "Making your PDF..." : state === "failed" ? "That didn't work. Try again" : "Download PDF"}
      </span>
    </button>
  );
}
