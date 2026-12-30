"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Download, Quote, Share2, X } from "lucide-react";
import type { Piece } from "@/lib/db";
import { canQuote, CardShape, CardTone, drawQuoteCard, fitsCard, getPassages, loadCardFonts, Passage } from "@/lib/quoteCard";
import { countReader } from "@/lib/readerCount";

type Range = { start: number; end: number };

// Tapping outside the chosen lines stretches them to reach; tapping an end line drops it.
// The lines always stay next to each other, so a card can't stitch separate parts together.
function nextRange(range: Range | null, tapped: number): Range | null {
  if (!range) return { start: tapped, end: tapped };
  const { start, end } = range;
  if (tapped < start) return { start: tapped, end };
  if (tapped > end) return { start, end: tapped };
  if (start === end) return null;
  if (tapped === start) return { start: start + 1, end };
  if (tapped === end) return { start, end: end - 1 };
  return { start: tapped, end: tapped };
}

const primaryButton =
  "flex flex-1 items-center justify-center gap-2 px-5 py-3 rounded-full bg-black text-white dark:bg-white dark:text-black text-base font-medium hover:opacity-90 disabled:opacity-40 transition-opacity";
const secondaryButton =
  "flex flex-1 items-center justify-center gap-2 px-5 py-3 rounded-full border border-gray-300 dark:border-gray-700 text-base font-medium hover:border-black dark:hover:border-white disabled:opacity-40 transition-colors";

export default function QuoteCard({ piece }: { piece: Piece }) {
  const [isOpen, setIsOpen] = useState(false);
  const passages = useMemo(() => (canQuote(piece) ? getPassages(piece) : []), [piece]);

  if (passages.length === 0) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all bg-white/40 dark:bg-black/20 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white text-xs font-medium"
      >
        <Quote size={15} />
        <span>Quote card</span>
      </button>
      {isOpen && <QuoteCardDialog piece={piece} passages={passages} onClose={() => setIsOpen(false)} />}
    </>
  );
}

function QuoteCardDialog({ piece, passages, onClose }: { piece: Piece; passages: Passage[]; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [range, setRange] = useState<Range | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    dialogRef.current?.showModal();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    loadCardFonts({ piece, passages })
      .catch((error) => console.error("Failed to load the card fonts:", error))
      .finally(() => setFontsReady(true));
  }, [piece, passages]);

  const chosen = useMemo(() => (range ? passages.slice(range.start, range.end + 1) : []), [passages, range]);
  const isTooLong = useMemo(
    () => fontsReady && chosen.length > 0 && !fitsCard({ piece, passages: chosen }),
    [fontsReady, piece, chosen]
  );
  const unit = !piece.mode || piece.mode === "poetry" ? "line" : "sentence";

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      aria-labelledby="quote-card-title"
      className="m-auto w-[calc(100%-2rem)] max-w-lg max-h-[calc(100dvh-2rem)] rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-black text-black dark:text-gray-100 shadow-2xl backdrop:bg-black/60 overflow-hidden"
    >
      <div className="flex flex-col max-h-[calc(100dvh-2rem)]">
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4">
          <div>
            <h2 id="quote-card-title" className="font-serif text-3xl leading-tight">
              {isPreviewing ? "Your quote card" : "Pick your lines"}
            </h2>
            {!isPreviewing && (
              <p className="mt-1 text-base text-gray-600 dark:text-gray-400">
                Tap the first {unit}, then the last.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className="p-2 -mr-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {isPreviewing ? (
          <Preview piece={piece} passages={chosen} onBack={() => setIsPreviewing(false)} />
        ) : (
          <>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 pb-4">
              {passages.map((passage, i) => {
                const isChosen = !!range && i >= range.start && i <= range.end;
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={isChosen}
                    onClick={() => setRange(nextRange(range, i))}
                    className={`block w-full text-left font-serif text-xl leading-snug px-3 py-2 border-l-2 transition-colors ${
                      passage.newBlock && i > 0 ? "mt-4" : ""
                    } ${
                      isChosen
                        ? "border-black dark:border-white bg-black/[0.06] dark:bg-white/[0.12]"
                        : "border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white"
                    }`}
                  >
                    {passage.text}
                  </button>
                );
              })}
            </div>
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800">
              <p role="status" className="text-base text-gray-600 dark:text-gray-400 empty:hidden mb-3">
                {isTooLong
                  ? `That's too long for one picture. Pick ${chosen.length > 1 ? `fewer ${unit}s` : `a shorter ${unit}`}.`
                  : ""}
              </p>
              <button
                type="button"
                disabled={!fontsReady || chosen.length === 0 || isTooLong}
                onClick={() => setIsPreviewing(true)}
                className={`${primaryButton} w-full`}
              >
                Make the picture
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

function Preview({ piece, passages, onBack }: { piece: Piece; passages: Passage[]; onBack: () => void }) {
  const [shape, setShape] = useState<CardShape>("story");
  const [tone, setTone] = useState<CardTone>("dark");
  const [card, setCard] = useState<{ file: File; url: string } | null>(null);
  const [message, setMessage] = useState("");

  // Drawn ahead of the tap, because phones only open the share menu straight after one
  useEffect(() => {
    let active = true;
    let url = "";
    setCard(null);
    setMessage("");
    drawQuoteCard({ piece, passages }, shape, tone)
      .then((blob) => {
        if (!active) return;
        const slug = (piece.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        url = URL.createObjectURL(blob);
        setCard({ file: new File([blob], `marrgin-${slug || "quote"}.png`, { type: "image/png" }), url });
      })
      .catch((error) => {
        console.error("Failed to make the quote card:", error);
        if (active) setMessage("The picture couldn't be made. Go back and try again.");
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [piece, passages, shape, tone]);

  const canShare = !!card && typeof navigator.canShare === "function" && navigator.canShare({ files: [card.file] });

  const share = async () => {
    if (!card) return;
    try {
      await navigator.share({ files: [card.file] });
      countReader(piece.id, "share");
    } catch (error) {
      // Closing the share menu is not a failure
      if ((error as Error).name !== "AbortError") setMessage("Sharing didn't open. Save the picture instead.");
    }
  };

  return (
    <>
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 pb-4">
        <div className="flex items-center justify-center h-[min(52dvh,30rem)]">
          {card ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={card.url}
              alt={`Quote from ${piece.title || "Untitled"}: ${passages.map((p) => p.text).join(" ")}`}
              className="max-w-full max-h-full rounded-lg border border-gray-200 dark:border-gray-800"
            />
          ) : (
            !message && <p className="font-serif text-lg text-gray-600 dark:text-gray-400 animate-pulse">Setting your lines...</p>
          )}
        </div>
        <p role="status" className="mt-3 text-center text-base text-gray-600 dark:text-gray-400 empty:hidden">
          {message}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Choice
            label="Shape"
            value={shape}
            onChange={setShape}
            options={[
              { value: "story", label: "Status" },
              { value: "post", label: "Post" },
            ]}
          />
          <Choice
            label="Colour"
            value={tone}
            onChange={setTone}
            options={[
              { value: "dark", label: "Black" },
              { value: "light", label: "Paper" },
            ]}
          />
        </div>
      </div>
      <div className="flex items-center gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-800">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to the lines"
          className="p-3 rounded-full border border-gray-300 dark:border-gray-700 hover:border-black dark:hover:border-white transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <a
          href={card?.url}
          download={card?.file.name}
          aria-disabled={!card}
          className={`${canShare ? secondaryButton : primaryButton} ${card ? "" : "opacity-40 pointer-events-none"}`}
        >
          <Download size={18} />
          Save
        </a>
        {canShare && (
          <button type="button" onClick={share} className={primaryButton}>
            <Share2 size={18} />
            Share
          </button>
        )}
      </div>
    </>
  );
}

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full border border-gray-300 dark:border-gray-700 p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`px-4 py-1.5 rounded-full text-base transition-colors ${
            value === option.value ? "bg-black text-white dark:bg-white dark:text-black" : "text-gray-600 dark:text-gray-400"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
