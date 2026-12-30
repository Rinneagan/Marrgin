"use client";

import React from "react";
import { Plus, Table as TableIcon, Trash2, X } from "lucide-react";

interface TableBlockProps {
  rows: string[][];
  onChange: (rows: string[][]) => void;
  onDelete: () => void;
}

const buttonClass =
  "inline-flex items-center gap-1 text-xs text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white disabled:opacity-40 transition-colors";

export function TableBlock({ rows, onChange, onDelete }: TableBlockProps) {
  const width = Math.max(1, ...rows.map((row) => row.length));
  const grid = rows.map((row) => Array.from({ length: width }, (_, i) => row[i] || ""));

  const setCell = (r: number, c: number, value: string) =>
    onChange(grid.map((row, i) => (i === r ? row.map((cell, j) => (j === c ? value : cell)) : row)));

  return (
    <div className="my-6 p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40">
      <div className="flex items-center gap-2 mb-3 text-xs uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
        <TableIcon className="w-4 h-4" />
        <span>Table. The first row is the headings.</span>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead>
            <tr>
              {grid[0]?.map((_, c) => (
                <th key={c} className="pb-1 text-right font-normal">
                  <button
                    type="button"
                    onClick={() => onChange(grid.map((row) => row.filter((_, j) => j !== c)))}
                    disabled={width <= 1}
                    aria-label={`Remove column ${c + 1}`}
                    title="Remove column"
                    className={buttonClass}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {grid.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c} className="border border-neutral-200 dark:border-neutral-700 p-0 min-w-[8rem]">
                    <input
                      type="text"
                      value={cell}
                      onChange={(e) => setCell(r, c, e.target.value)}
                      aria-label={r === 0 ? `Heading of column ${c + 1}` : `Row ${r}, column ${c + 1}`}
                      placeholder={r === 0 ? "Heading" : ""}
                      className={`w-full px-3 py-2 bg-white dark:bg-neutral-900 font-serif text-base text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-neutral-500 ${
                        r === 0 ? "font-semibold" : ""
                      }`}
                    />
                  </td>
                ))}
                <td className="pl-2">
                  <button
                    type="button"
                    onClick={() => onChange(grid.filter((_, i) => i !== r))}
                    disabled={grid.length <= 1}
                    aria-label={r === 0 ? "Remove heading row" : `Remove row ${r}`}
                    title="Remove row"
                    className={buttonClass}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-4 pt-3">
        <button type="button" onClick={() => onChange([...grid, Array(width).fill("")])} className={buttonClass}>
          <Plus className="w-3.5 h-3.5" /> Add row
        </button>
        <button type="button" onClick={() => onChange(grid.map((row) => [...row, ""]))} className={buttonClass}>
          <Plus className="w-3.5 h-3.5" /> Add column
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="ml-auto inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 dark:text-rose-400"
        >
          <Trash2 className="w-3.5 h-3.5" /> Remove table
        </button>
      </div>
    </div>
  );
}
