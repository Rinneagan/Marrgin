"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllPoems, Piece } from "@/lib/db";
import { pickReadNext } from "@/lib/readNext";
import { getShareSummary } from "@/lib/share";

// Kept for the visit, so suggestions move on instead of sending a reader back and forth
const openedIds = new Set<string>();

function SuggestedPiece({ label, piece }: { label: string; piece: Piece }) {
  const [coverFailed, setCoverFailed] = useState(false);
  const summary = getShareSummary(piece);

  return (
    <section>
      <h2 className="font-mono text-sm uppercase tracking-[0.25em] text-neutral-600 dark:text-neutral-400 font-medium mb-4 px-1">
        {label}
      </h2>
      <Link
        href={`/read/${piece.id}`}
        className="group flex items-center gap-5 sm:gap-7 p-5 sm:p-6 rounded-2xl bg-white/70 dark:bg-black/60 backdrop-blur-xl border border-gray-200/80 dark:border-gray-800/80 hover:border-gray-400 dark:hover:border-gray-600 transition-colors"
      >
        {piece.coverImage && !coverFailed && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={piece.coverImage}
            alt=""
            onError={() => setCoverFailed(true)}
            className="w-20 h-20 sm:w-28 sm:h-28 shrink-0 rounded-xl object-cover bg-gray-100 dark:bg-gray-900"
          />
        )}
        <span className="flex-1 min-w-0">
          <span className="block text-[13px] uppercase tracking-widest text-neutral-600 dark:text-neutral-400 mb-1">
            {(piece.mode || "poetry").replace("-", " ")}
          </span>
          <span className="block font-serif text-2xl md:text-3xl leading-tight text-neutral-900 dark:text-neutral-100 group-hover:underline underline-offset-4 decoration-1">
            {piece.title}
          </span>
          {summary && (
            <span className="mt-2 text-base leading-relaxed text-neutral-600 dark:text-neutral-400 line-clamp-2">
              {summary}
            </span>
          )}
        </span>
        <ArrowRight size={20} className="hidden sm:block shrink-0 text-neutral-600 dark:text-neutral-400 group-hover:translate-x-1 transition-transform" />
      </Link>
    </section>
  );
}

export default function ReadNext({ piece }: { piece: Piece }) {
  const [{ next, aside }, setSuggestions] = useState<ReturnType<typeof pickReadNext>>({ next: null, aside: null });
  const containerRef = useRef<HTMLDivElement>(null);

  // The list includes full texts and covers, so it is only fetched as the reader nears the end
  useEffect(() => {
    openedIds.add(piece.id);
    const container = containerRef.current;
    if (!container) return;

    let active = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        getAllPoems()
          .then(published => {
            if (active) setSuggestions(pickReadNext(piece, published, openedIds));
          })
          .catch(error => console.error("Failed to load the next piece:", error));
      },
      { rootMargin: "1000px 0px" }
    );
    observer.observe(container);

    return () => {
      active = false;
      observer.disconnect();
    };
  }, [piece]);

  return (
    <div ref={containerRef} className="w-full max-w-[820px] mx-auto">
      {(next || aside) && (
        <nav aria-label="Read next" className="space-y-10">
          {next && (
            <SuggestedPiece key={next.id} label={next.mode === "investigation" ? "Read the next investigation" : "Read next"} piece={next} />
          )}
          {aside && (
            <SuggestedPiece
              key={aside.id}
              label={`${next ? "Or take" : "Take"} a look at this ${aside.mode === "essay" ? "essay" : "poem"}`}
              piece={aside}
            />
          )}
        </nav>
      )}
    </div>
  );
}
