"use client";

import { useState } from "react";
import { MoreHorizontal, MoreVertical, Share, Smartphone, X } from "lucide-react";
import { hideSuggestion, openInstallPrompt, Phone, usePhone, useSuggestionHidden } from "@/lib/homeScreen";

function Steps({ phone }: { phone: Phone }) {
  const icon = "inline align-[-2px] mx-0.5";
  return (
    <ol className="list-decimal pl-5 space-y-1.5 font-serif text-base text-neutral-700 dark:text-neutral-300">
      {phone === "ios" ? (
        <>
          <li>
            Tap Share <Share size={15} className={icon} aria-hidden />. If you don&rsquo;t see it, tap{" "}
            <MoreHorizontal size={15} className={icon} aria-label="the three dots" /> first.
          </li>
          <li>Scroll down and tap &ldquo;Add to Home Screen&rdquo;.</li>
          <li>Tap &ldquo;Add&rdquo;.</li>
        </>
      ) : (
        <>
          <li>
            Open your browser&rsquo;s menu <MoreVertical size={15} className={icon} aria-hidden />.
          </li>
          <li>Tap &ldquo;Add to Home screen&rdquo; or &ldquo;Install app&rdquo;.</li>
        </>
      )}
    </ol>
  );
}

function useAdd() {
  const phone = usePhone();
  const [showSteps, setShowSteps] = useState(false);
  const add = async () => {
    if (showSteps) return setShowSteps(false);
    if (!(await openInstallPrompt())) setShowSteps(true);
  };
  return { phone, showSteps, add };
}

/** The quiet card after a piece. Once closed it never comes back on that phone. */
export function HomeScreenCard() {
  const { phone, showSteps, add } = useAdd();
  const hidden = useSuggestionHidden();
  if (!phone || hidden) return null;

  return (
    <aside
      aria-label="Add Marrgin to your home screen"
      className="mt-6 p-5 rounded-3xl border border-gray-200/80 dark:border-gray-800/80"
    >
      <div className="flex items-center gap-3">
        <p className="flex-1 font-serif text-base leading-snug text-neutral-700 dark:text-neutral-300">
          Keep Marrgin on your home screen
        </p>
        <button
          type="button"
          onClick={add}
          aria-expanded={showSteps}
          className="shrink-0 px-4 py-2 rounded-full border border-neutral-300 dark:border-neutral-700 text-base font-medium text-neutral-800 dark:text-neutral-200"
        >
          {showSteps ? "Hide" : "Add"}
        </button>
        <button
          type="button"
          onClick={hideSuggestion}
          aria-label="Don't show this again"
          className="shrink-0 p-2 -mr-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100"
        >
          <X size={18} />
        </button>
      </div>
      {showSteps && (
        <div className="mt-4 pt-4 border-t border-gray-200/70 dark:border-gray-800/70">
          <Steps phone={phone} />
        </div>
      )}
    </aside>
  );
}

/** The menu entry, which stays available after the card is closed. */
export function HomeScreenMenuItem() {
  const { phone, showSteps, add } = useAdd();
  if (!phone) return null;

  return (
    <div className="mb-3">
      <button
        type="button"
        onClick={add}
        aria-expanded={showSteps}
        className="flex items-center gap-3 px-3 py-2 w-full text-left text-sm rounded-xl text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
      >
        <Smartphone size={17} strokeWidth={1.6} className="text-neutral-600 dark:text-neutral-400" />
        <span>Add to home screen</span>
      </button>
      {showSteps && (
        <div className="px-3 pt-1 pb-2">
          <Steps phone={phone} />
        </div>
      )}
    </div>
  );
}
