"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, X } from "lucide-react";
import { loadTwi, saveTwiDraft, showTwi, TwiVersion } from "@/lib/twi";

interface TwiVersionModalProps {
  pieceId: string;
  title: string;
  content: string;
  isPublished: boolean;
  isVaulted: boolean;
  onClose: () => void;
}

const EMPTY: TwiVersion = { title: "", content: "" };
const TWI_LETTERS = ["ɛ", "ɔ", "Ɛ", "Ɔ"];

const primaryButton =
  "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-40";
const quietButton =
  "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-gray-200 dark:border-gray-800 text-neutral-600 dark:text-neutral-400 text-sm font-medium hover:border-neutral-400 transition-colors disabled:opacity-40";

// Shows the English poem next to a place to write the Twi one. Typing only saves privately:
// readers get a Twi version when the author chooses to show it.
export default function TwiVersionModal({
  pieceId, title, content, isPublished, isVaulted, onClose,
}: TwiVersionModalProps) {
  const [twi, setTwi] = useState<TwiVersion>(EMPTY);
  const [shown, setShown] = useState<TwiVersion>(EMPTY);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "failed">("loading");
  const [isBusy, setIsBusy] = useState(false);
  const [isSaved, setIsSaved] = useState(true);
  const [error, setError] = useState("");
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const latestRef = useRef(EMPTY);

  useEffect(() => {
    let isOpen = true;
    loadTwi(pieceId)
      .then((loaded) => {
        if (!isOpen) return;
        latestRef.current = loaded.draft;
        setTwi(loaded.draft);
        setShown(loaded.shown);
        setLoadState("ready");
      })
      .catch((e) => {
        console.error("Failed to load the Twi version:", e);
        if (isOpen) setLoadState("failed");
      });
    return () => {
      isOpen = false;
    };
  }, [pieceId]);

  const save = useCallback(async () => {
    try {
      await saveTwiDraft(twi, pieceId);
      // More may have been typed while this was saving
      if (latestRef.current === twi) setIsSaved(true);
      setError("");
      return true;
    } catch (e) {
      console.error("Failed to save the Twi version:", e);
      setError("Your Twi version didn't save. Check your connection and keep this window open.");
      return false;
    }
  }, [twi, pieceId]);

  useEffect(() => {
    if (isSaved) return;
    const timer = setTimeout(save, 1200);
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeunload", warn);
    };
  }, [isSaved, save]);

  const edit = (change: Partial<TwiVersion>) => {
    latestRef.current = { ...latestRef.current, ...change };
    setTwi(latestRef.current);
    setIsSaved(false);
  };

  // execCommand types the letter at the cursor and keeps undo working
  const typeLetter = (letter: string) => {
    if (document.activeElement !== titleRef.current) contentRef.current?.focus();
    document.execCommand("insertText", false, letter);
  };

  const close = async () => {
    setIsBusy(true);
    if (isSaved || (await save())) onClose();
    else setIsBusy(false);
  };

  const changeShown = async (version: TwiVersion) => {
    setIsBusy(true);
    if (isSaved || (await save())) {
      try {
        await showTwi(version, pieceId);
        setShown({ title: version.title.trim(), content: version.content.trim() });
        setError("");
      } catch (e) {
        console.error("Failed to update the Twi version readers see:", e);
        setError("That didn't work. Check your connection and try again.");
      }
    }
    setIsBusy(false);
  };

  const isShown = Boolean(shown.content);
  const hasChanges = twi.content.trim() !== shown.content || twi.title.trim() !== shown.title;
  const status = !isShown
    ? "Private. Only you can see this."
    : hasChanges
    ? "Your latest changes are private until you update."
    : isPublished && !isVaulted
    ? "Readers can switch to this version."
    : isVaulted
    ? "Vaulted with the poem. Only readers with the passphrase can see it."
    : "Ready. Readers will see it once the poem is published.";

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Twi version"
        className="w-full sm:max-w-5xl h-[100dvh] sm:h-[85vh] bg-white dark:bg-neutral-950 sm:rounded-3xl sm:border border-gray-200 dark:border-gray-800 shadow-2xl flex flex-col"
      >
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-900 flex items-center justify-between">
          <h3 className="font-serif text-xl text-neutral-900 dark:text-neutral-100">Twi Version</h3>
          <div className="flex items-center gap-3">
            <span className="text-sm text-neutral-500" aria-live="polite">
              {loadState === "ready" && (isSaved ? "Saved" : "Saving...")}
            </span>
            <button
              type="button"
              onClick={close}
              disabled={isBusy}
              aria-label="Close"
              className="p-1.5 text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 rounded-lg disabled:opacity-30"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {loadState === "ready" ? (
          <div className="flex-1 min-h-0 flex flex-col-reverse sm:flex-row">
            <div className="h-1/3 sm:h-auto sm:flex-1 overflow-y-auto px-6 sm:px-8 py-6 border-t sm:border-t-0 sm:border-r border-gray-100 dark:border-gray-900">
              <h4 className="font-serif text-2xl mb-4 text-neutral-500">{title || "Untitled"}</h4>
              <p className="font-poem text-lg leading-loose whitespace-pre-wrap text-neutral-500">
                {content.replace(/<\/?fold>/g, "").trim() || "The English poem is empty."}
              </p>
            </div>
            <div className="flex-1 min-h-0 flex flex-col px-6 sm:px-8 py-6">
              <input
                ref={titleRef}
                lang="tw"
                type="text"
                aria-label="Twi title"
                placeholder="Twi title (optional)"
                value={twi.title}
                onChange={(e) => edit({ title: e.target.value })}
                className="w-full bg-transparent font-serif text-2xl mb-4 text-neutral-900 dark:text-neutral-100 outline-none placeholder:text-neutral-400"
              />
              <textarea
                ref={contentRef}
                lang="tw"
                spellCheck={false}
                aria-label="Twi poem"
                placeholder="Write the poem in Twi..."
                value={twi.content}
                onChange={(e) => edit({ content: e.target.value })}
                className="flex-1 min-h-0 w-full bg-transparent font-poem text-lg leading-loose text-neutral-900 dark:text-neutral-100 outline-none resize-none placeholder:text-neutral-400"
              />
              <div role="group" aria-label="Twi letters" className="pt-3 flex gap-2">
                {TWI_LETTERS.map((letter) => (
                  <button
                    key={letter}
                    type="button"
                    // Keeps the cursor where it is in the poem
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => typeLetter(letter)}
                    aria-label={`Type ${letter === letter.toLowerCase() ? "" : "capital "}${letter}`}
                    className="w-11 h-11 rounded-xl border border-gray-200 dark:border-gray-800 text-xl text-neutral-800 dark:text-neutral-200 hover:border-neutral-400 transition-colors"
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center gap-2 px-6 text-center text-neutral-500">
            {loadState === "loading" ? (
              <><Loader2 size={16} className="animate-spin" /> Loading...</>
            ) : (
              "Your Twi version couldn't be loaded. Close this window and open it again."
            )}
          </div>
        )}

        {loadState === "ready" && (
          <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-900 flex flex-wrap items-center justify-between gap-3">
            {error ? (
              <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
            ) : (
              <p className="text-sm text-neutral-500">{status}</p>
            )}
            <div className="flex gap-2 ml-auto">
              {isShown && (
                <button type="button" onClick={() => changeShown(EMPTY)} disabled={isBusy} className={quietButton}>
                  Hide from readers
                </button>
              )}
              {(!isShown || hasChanges) && (
                <button
                  type="button"
                  onClick={() => changeShown(twi)}
                  disabled={isBusy || !twi.content.trim()}
                  className={primaryButton}
                >
                  {isShown ? "Update" : "Show to readers"}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
