import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Piece, EditorialMode } from "@/lib/db";
import PoemRenderer from "@/components/PoemRenderer";
import ProseRenderer from "@/components/ProseRenderer";
import MethodologyDisclosure from "@/components/MethodologyDisclosure";
import LimitationsDisclosure from "@/components/LimitationsDisclosure";
import PublicSources from "@/components/PublicSources";
import CorrectionsNotice from "@/components/CorrectionsNotice";
import FieldNoteBlocks from "@/components/FieldNoteBlocks";
import DataStoryMetadata from "@/components/DataStoryMetadata";

interface PieceBodyProps {
  piece: Piece;
  twiContent?: string; // Shown in place of the English poem
  echoedIndexes?: number[];
  onLineClick?: (index: number) => void;
  onParagraphClick?: (index: number, text: string) => void;
  isAfterwordUnlocked?: boolean;
}

// Everything under a piece's header. The published page and the Writing Desk preview both use it,
// so what the author previews is what readers get.
export default function PieceBody({
  piece,
  twiContent,
  echoedIndexes = [],
  onLineClick,
  onParagraphClick,
  isAfterwordUnlocked = true,
}: PieceBodyProps) {
  const mode: EditorialMode = piece.mode || "poetry";

  return (
    <>
      {/* 1. POETRY MODE */}
      {mode === "poetry" && (
        <>
          {piece.epigraph && (
            <div className="mb-14 italic text-sm text-gray-500 dark:text-gray-400 text-right max-w-sm ml-auto border-r-2 border-gray-200 dark:border-gray-800 pr-4 font-serif">
              {piece.epigraph}
            </div>
          )}

          {twiContent ? (
            // Echoes belong to the English lines, so Twi lines can't be tapped
            <div lang="tw">
              <PoemRenderer content={twiContent} aesthetic={piece.aesthetic} fontSize={piece.fontSize || "medium"} />
            </div>
          ) : piece.isScrapbook ? (
            <div className="relative w-full min-h-[600px] border border-gray-100 dark:border-gray-800 rounded-xl bg-white/5 overflow-hidden">
              {piece.scrapbookElements?.map((el, i) => (
                <div 
                  key={i} 
                  style={{ position: 'absolute', left: el.x, top: el.y }}
                  className="font-poem text-xl text-gray-800 dark:text-gray-200 whitespace-pre-wrap max-w-sm"
                >
                  {el.text}
                </div>
              ))}
            </div>
          ) : (
            <PoemRenderer 
              content={piece.content}
              aesthetic={piece.aesthetic}
              echoedLines={echoedIndexes}
              onLineClick={onLineClick}
              fontSize={piece.fontSize || "medium"}
            />
          )}

          {piece.footnote && (
            <div className="mt-14 pt-8 border-t border-gray-100 dark:border-gray-800 text-sm text-gray-500 dark:text-gray-400 font-serif">
              * {piece.footnote}
            </div>
          )}

          {/* Earned Afterword Timer */}
          <AnimatePresence>
            {piece.afterword && isAfterwordUnlocked && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ duration: 2 }}
                className="mt-16 pt-16 border-t-2 border-gray-100 dark:border-gray-800"
              >
                <h3 className="font-serif text-2xl mb-4 text-accent">Author's Afterword</h3>
                <p className="font-poem text-lg leading-relaxed text-gray-600 dark:text-gray-300">
                  {piece.afterword}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

        </>
      )}

      {/* 2. ESSAY MODE: Literary long-form prose */}
      {mode === "essay" && (
        <>
          {piece.epigraph && (
            <div className="mb-12 italic text-base text-gray-600 dark:text-gray-400 text-right max-w-md ml-auto border-r-2 border-accent/40 pr-4 font-serif">
              {piece.epigraph}
            </div>
          )}

          <ProseRenderer 
            content={piece.content}
            onParagraphClick={onParagraphClick}
            echoedParagraphs={echoedIndexes}
            mode="essay"
            fontSize={piece.fontSize || "medium"}
          />

          {piece.footnote && (
            <div className="mt-14 pt-6 border-t border-gray-200 dark:border-gray-800 text-sm text-gray-500 dark:text-gray-400 font-serif">
              * {piece.footnote}
            </div>
          )}

          {piece.afterword && (
            <div className="mt-14 pt-8 border-t border-gray-200 dark:border-gray-800">
              <h3 className="font-serif text-xl mb-3 text-accent font-medium">Author's Note</h3>
              <p className="font-serif text-base leading-relaxed text-gray-700 dark:text-gray-300 italic">
                {piece.afterword}
              </p>
            </div>
          )}
        </>
      )}

      {/* 3. INVESTIGATION MODE: Rigorous reporting centerpiece */}
      {mode === "investigation" && (
        <>
          <ProseRenderer 
            content={piece.content}
            onParagraphClick={onParagraphClick}
            echoedParagraphs={echoedIndexes}
            mode="investigation"
            fontSize={piece.fontSize || "medium"}
          />

          {/* How we reported this (Methodology Disclosure) */}
          <MethodologyDisclosure methodology={piece.methodology} />

          {/* What we could not establish (Limitations Disclosure) */}
          <LimitationsDisclosure limitations={piece.limitations} />

          {/* Public Sources (Strictly public citations, never editorialWorkspaces) */}
          <PublicSources sources={piece.publicSources || (piece.dataSources as any)} />

          {/* Subdued Corrections Notice (if present) */}
          <CorrectionsNotice corrections={piece.corrections} />

          {piece.footnote && (
            <div className="mt-10 pt-6 border-t border-gray-100 dark:border-gray-900 text-xs text-gray-600 dark:text-gray-400 font-sans">
              * {piece.footnote}
            </div>
          )}
        </>
      )}

      {/* 4. FIELD NOTE MODE: Notebook with Observation / Finding / Inference */}
      {mode === "field-note" && (
        <>
          <FieldNoteBlocks 
            observation={piece.observation}
            finding={piece.finding}
            inference={piece.inference}
            rawContent={piece.content}
            fontSize={piece.fontSize || "medium"}
          />

          {piece.footnote && (
            <div className="mt-10 pt-6 border-t border-gray-100 dark:border-gray-900 text-xs text-gray-600 dark:text-gray-400 font-sans">
              * {piece.footnote}
            </div>
          )}
        </>
      )}

      {/* 5. DATA STORY MODE: Analytical disclosure & visualization slot */}
      {mode === "data-story" && (
        <>
          <DataStoryMetadata 
            datasetName={piece.datasetName}
            dataSource={piece.dataSource}
            dataTimeframe={piece.dataTimeframe}
            dataUnits={piece.dataUnits}
            dataConfig={piece.dataConfig}
          />

          <ProseRenderer 
            content={piece.content}
            onParagraphClick={onParagraphClick}
            echoedParagraphs={echoedIndexes}
            mode="data-story"
            fontSize={piece.fontSize || "medium"}
          />

          <MethodologyDisclosure methodology={piece.methodology} />
          <LimitationsDisclosure limitations={piece.limitations} />
          <PublicSources sources={piece.publicSources || (piece.dataSources as any)} />
        </>
      )}
    </>
  );
}
