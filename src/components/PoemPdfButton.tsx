"use client";

import { useEffect, useRef, useState } from "react";
import { Download, X } from "lucide-react";
import type { Piece } from "@/lib/db";
import { PAPER_GROUPS, paperThumbnail } from "@/lib/poemPapers";
import { makePoemPdf, preparePreview } from "@/lib/poemPdf";

export default function PoemPdfButton({ piece }: { piece: Piece }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all bg-white/40 dark:bg-black/20 border border-gray-200 dark:border-gray-800 text-gray-600 hover:text-black dark:hover:text-white text-sm font-medium"
      >
        <Download size={15} />
        <span>Download PDF</span>
      </button>
      {isOpen && <PoemPdfDialog piece={piece} onClose={() => setIsOpen(false)} />}
    </>
  );
}

function PoemPdfDialog({ piece, onClose }: { piece: Piece; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paper, setPaper] = useState(PAPER_GROUPS[0].papers[0]);
  const [isMaking, setIsMaking] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    dialogRef.current?.showModal();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setMessage("");
    preparePreview(piece, paper)
      .then((draw) => {
        if (active && canvasRef.current) draw(canvasRef.current);
      })
      .catch((error) => {
        console.error("Failed to show the background:", error);
        if (active) setMessage("That background didn't load. Try another one.");
      });
    return () => {
      active = false;
    };
  }, [piece, paper]);

  const download = async () => {
    setIsMaking(true);
    setMessage("");
    try {
      const url = URL.createObjectURL(await makePoemPdf(piece, paper));
      const slug = (piece.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const link = document.createElement("a");
      link.href = url;
      link.download = `${slug || "poem"}-ebenezer-essel.pdf`;
      link.click();
      // Phones can still be reading the file when the click returns
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      console.error("Failed to make the PDF:", error);
      setMessage("The PDF couldn't be made. Try again.");
    } finally {
      setIsMaking(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      aria-labelledby="poem-pdf-title"
      className="m-auto w-[calc(100%-2rem)] max-w-lg md:max-w-4xl max-h-[calc(100dvh-2rem)] rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-black text-black dark:text-gray-100 shadow-2xl backdrop:bg-black/60 overflow-hidden"
    >
      <div className="flex flex-col h-[calc(100dvh-2rem)] md:h-[min(46rem,calc(100dvh-2rem))]">
        <div className="flex items-center justify-between gap-4 px-6 pt-5 pb-3">
          <h2 id="poem-pdf-title" className="font-serif text-3xl leading-tight">
            Pick a background
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className="p-2 -mr-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 min-h-0 flex flex-col md:flex-row md:gap-8 md:px-6">
          <div className="flex flex-col items-center px-6 md:px-0 pb-3 md:w-[22rem] md:justify-center">
            <canvas
              ref={canvasRef}
              width={1240}
              height={1754}
              role="img"
              aria-label={`First page of ${piece.title || "the poem"} on ${paper.name}`}
              className="h-[36dvh] md:h-auto md:max-h-[calc(100dvh-16rem)] md:max-w-full aspect-[1240/1754] rounded-lg border border-gray-200 dark:border-gray-800"
            />
            <p className="mt-2 text-center text-base leading-snug">
              {paper.name}
              <span className="block text-sm text-gray-600 dark:text-gray-400">{paper.by}</span>
            </p>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 md:px-1 pt-1 pb-4 border-t md:border-t-0 border-gray-200 dark:border-gray-800">
            {PAPER_GROUPS.map((group) => (
              <fieldset key={group.name} className="mt-3">
                <legend className="mb-2 text-base text-gray-600 dark:text-gray-400">{group.name}</legend>
                <div className="grid grid-cols-4 md:grid-cols-6 gap-2.5">
                  {group.papers.map((option) => (
                    <label key={option.id} title={option.name} className="relative block cursor-pointer">
                      <input
                        type="radio"
                        name="poem-paper"
                        checked={option.id === paper.id}
                        onChange={() => setPaper(option)}
                        className="peer absolute inset-0 opacity-0 cursor-pointer"
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={paperThumbnail(option)}
                        alt={option.name}
                        width={180}
                        height={255}
                        loading="lazy"
                        className="w-full h-auto rounded-md ring-1 ring-gray-200 dark:ring-gray-800 peer-checked:ring-[3px] peer-checked:ring-black dark:peer-checked:ring-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-gray-500"
                      />
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800">
          <p role="status" className="text-center text-base text-gray-600 dark:text-gray-400 empty:hidden mb-3">
            {message}
          </p>
          <button
            type="button"
            onClick={download}
            disabled={isMaking}
            className="flex w-full items-center justify-center gap-2 px-5 py-3 rounded-full bg-black text-white dark:bg-white dark:text-black text-base font-medium hover:opacity-90 disabled:opacity-40 transition-opacity"
          >
            <Download size={18} />
            {isMaking ? "Making your PDF..." : "Download PDF"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
