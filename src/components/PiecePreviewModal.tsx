"use client";

import React from "react";
import { Piece, EditorialMode } from "@/lib/db";
import { X, Eye } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import PieceHeader from "@/components/PieceHeader";
import PieceBody from "@/components/PieceBody";
import { getReadingTime } from "@/lib/readingTime";

interface PiecePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  piece: Piece;
}

export default function PiecePreviewModal({
  isOpen,
  onClose,
  piece,
}: PiecePreviewModalProps) {
  if (!isOpen) return null;

  const mode: EditorialMode = piece.mode || "poetry";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/80 backdrop-blur-md p-4 sm:p-8 flex items-start justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 15 }}
          className="bg-white dark:bg-black border border-gray-200 dark:border-gray-800 rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden my-6 relative"
        >
          {/* Top Banner Notice */}
          <div className="sticky top-0 z-20 px-6 py-3 bg-amber-500/10 dark:bg-amber-950/40 border-b border-amber-500/20 backdrop-blur-md flex items-center justify-between text-xs font-sans">
            <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-medium">
              <Eye size={14} />
              <span>Preview Mode · Exact Reader Experience ({mode})</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {mode === "poetry" && piece.dedication && (
            <p className="px-6 pt-6 text-center text-sm text-neutral-600 dark:text-neutral-400">
              Readers first see your dedication on its own for a few seconds: <em>{piece.dedication}</em>
            </p>
          )}

          {/* Reader Article Canvas */}
          <div className="py-12 px-6 sm:px-10 max-w-[820px] mx-auto">
            {/* Header */}
            <PieceHeader
              piece={piece}
              readingTimeText={getReadingTime(piece)}
            />

            <div className="max-w-[760px] mx-auto">
              <PieceBody piece={piece} />
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
