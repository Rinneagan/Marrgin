"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getReaderNumbers, Piece, ReaderNumbers as Numbers } from "@/lib/db";
import { READ_SECONDS } from "@/lib/readerCount";

const TOP = 5;

export default function ReaderNumbers({ published }: { published: Piece[] }) {
  const [numbers, setNumbers] = useState<Numbers | null>(null);
  const [failed, setFailed] = useState(false);
  const [sortBy, setSortBy] = useState<"reads" | "shares">("reads");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    getReaderNumbers().then(setNumbers).catch((error) => {
      console.error("Error loading reader numbers:", error);
      setFailed(true);
    });
  }, []);

  const other = sortBy === "reads" ? "shares" : "reads";
  const rows = published
    .filter((piece) => !piece.isVaulted) // Vault visits are never counted
    .map((piece) => ({
      id: piece.id,
      title: piece.title,
      reads: numbers?.pieces[piece.id]?.reads ?? 0,
      shares: numbers?.pieces[piece.id]?.shares ?? 0,
    }))
    .sort((a, b) => b[sortBy] - a[sortBy] || b[other] - a[other] || a.title.localeCompare(b.title));
  const visible = showAll ? rows : rows.slice(0, TOP);
  const olderReads = published.reduce((sum, piece) => sum + (piece.readsCount || 0), 0);

  return (
    <section className="space-y-4">
      <div className="border-b border-gray-200/60 dark:border-gray-800/60 pb-2">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-neutral-500 dark:text-neutral-400 font-medium">
          Reader numbers
        </h2>
      </div>

      {failed || !numbers?.since ? (
        <div className="py-10 px-4 text-center rounded-2xl border border-dashed border-gray-200 dark:border-gray-800 text-neutral-400 font-serif text-sm">
          {failed
            ? "Your reader numbers couldn't be loaded. Refresh the page to try again."
            : numbers
              ? "Nothing counted yet. Your numbers will appear here after the next reader visits."
              : "Loading reader numbers..."}
        </div>
      ) : (
        <>
          <table className="w-full font-sans text-sm">
            <thead>
              <tr className="text-xs text-neutral-500 dark:text-neutral-400">
                <th scope="col" className="px-3 py-2 text-left font-normal">Piece</th>
                {(["reads", "shares"] as const).map((column) => (
                  <th
                    key={column}
                    scope="col"
                    aria-sort={sortBy === column ? "descending" : undefined}
                    className="w-20 px-3 py-2 text-right font-normal"
                  >
                    <button
                      onClick={() => setSortBy(column)}
                      title={`Show most ${column} first`}
                      className={`capitalize transition-colors hover:text-neutral-900 dark:hover:text-neutral-100 ${
                        sortBy === column ? "text-amber-800 dark:text-amber-400 font-medium underline underline-offset-4" : ""
                      }`}
                    >
                      {column}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-900">
              {visible.map((row) => (
                <tr key={row.id}>
                  <td className="px-3 py-3 font-serif text-base text-neutral-900 dark:text-neutral-100">
                    <Link href={`/read/${row.id}`} className="hover:text-amber-900 dark:hover:text-amber-400 transition-colors">
                      {row.title}
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums lining-nums text-neutral-700 dark:text-neutral-300">{row.reads.toLocaleString("en")}</td>
                  <td className="px-3 py-3 text-right tabular-nums lining-nums text-neutral-700 dark:text-neutral-300">{row.shares.toLocaleString("en")}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {rows.length > TOP && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="px-3 text-xs font-sans text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 underline underline-offset-4 transition-colors"
            >
              {showAll ? `Show top ${TOP}` : `Show all ${rows.length}`}
            </button>
          )}

          <p className="px-3 text-xs leading-relaxed text-neutral-500 font-sans">
            {`Counted since ${new Date(numbers.since).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}. `}
            {`A read is a visit of ${READ_SECONDS} seconds or more, so one person can add several. `}
            A share is a use of a Share button, for a piece or a quote card. Saved pictures and links copied any
            other way can&rsquo;t be seen. Your own visits don&rsquo;t count while you&rsquo;re signed in.
            {olderReads > 0 &&
              ` The older count on your Profile page (${olderReads.toLocaleString("en")} reads) misses people who close the page and includes your own visits, so it isn’t added here.`}
          </p>
        </>
      )}
    </section>
  );
}
