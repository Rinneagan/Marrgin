"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Mail } from "lucide-react";
import { getPieceEmail } from "@/lib/newsletter";

// For the author: copies the email announcing this piece, ready to paste into Buttondown
export default function CopyEmailButton({ piece }: { piece: Parameters<typeof getPieceEmail>[0] }) {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(getPieceEmail(piece));
      setCopied(true);
      clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this email:", getPieceEmail(piece));
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all bg-white/40 dark:bg-black/20 border border-gray-200 dark:border-gray-800 text-gray-500 hover:text-black dark:hover:text-white hover:border-accent text-xs font-medium"
      title="Copy the email announcing this piece"
    >
      {copied ? <Check size={14} /> : <Mail size={14} />}
      <span aria-live="polite">{copied ? "Email copied" : "Copy email"}</span>
    </button>
  );
}
