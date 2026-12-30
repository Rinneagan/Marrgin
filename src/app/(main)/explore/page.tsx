"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getAllPoems, Piece, searchPieces, EditorialMode, EditorialGroup, getEditorialGroup } from "@/lib/db";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  X, 
  Feather, 
  Eye, 
  BarChart3,
  HelpCircle
} from "lucide-react";
import { getTopics, pieceMatchesTopic } from "@/lib/topics";
import { getEmptySections } from "@/lib/sections";
import PieceCard from "@/components/PieceCard";

function ExploreContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialMode = searchParams.get("mode") || "all";
  const initialTag = searchParams.get("tag") || searchParams.get("location") || "";
  const initialQ = searchParams.get("q") || "";

  const [allPieces, setAllPieces] = useState<Piece[]>([]);
  const [loading, setLoading] = useState(true);

  // Discovery Controls
  const [searchQuery, setSearchQuery] = useState(initialQ);
  const [selectedGroup, setSelectedGroup] = useState<string>(initialMode);
  const [writingSubfilter, setWritingSubfilter] = useState<"all" | "poetry" | "essay">("all");
  const [selectedTag, setSelectedTag] = useState<string>(initialTag);

  // Each link sets both filters: one left over from the last page could hide everything the new link points to
  useEffect(() => {
    setSelectedGroup(searchParams.get("mode") || "all");
    setWritingSubfilter("all");
    setSelectedTag(searchParams.get("tag") || searchParams.get("location") || "");
  }, [searchParams]);

  useEffect(() => {
    getAllPoems()
      .then(data => {
        setAllPieces(data as Piece[]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Editorial Group Definitions
  const editorialGroups = [
    { id: "all", label: "All Work" },
    { id: "writing", label: "Writing", description: "Poems, essays, and other attempts to make sense of things." },
    { id: "investigation", label: "Investigations", description: "In-depth investigative reporting, public records, and central questions." },
    { id: "field-note", label: "Field Notes", description: "Firsthand observations, evidence, and inferences recorded on the ground." },
    { id: "data-story", label: "Data Stories", description: "Empirical measurements, environmental records, and analytical narratives." },
  ].filter(group => !getEmptySections(allPieces).includes(group.id));

  // Filtering Pipeline: Group/Mode -> Writing Subfilter -> Tag -> Search Query
  const groupPieces = useMemo(() => {
    let result = allPieces;

    // 1. Group / Mode Filter
    if (selectedGroup === "writing") {
      result = result.filter(p => {
        const mode = p.mode || "poetry";
        if (writingSubfilter === "poetry") return mode === "poetry";
        if (writingSubfilter === "essay") return mode === "essay";
        return mode === "poetry" || mode === "essay";
      });
    } else if (selectedGroup !== "all") {
      result = result.filter(p => (p.mode || "poetry") === selectedGroup);
    }

    return result;
  }, [allPieces, selectedGroup, writingSubfilter]);

  // Only topics found in the current group, plus the selected one so it can always be switched off
  const topics = useMemo(() => {
    const available = getTopics(groupPieces);
    const isListed = available.some(t => t.toLowerCase() === selectedTag.toLowerCase());
    return selectedTag && !isListed ? [...available, selectedTag] : available;
  }, [groupPieces, selectedTag]);

  const filteredPieces = useMemo(() => {
    let result = groupPieces;

    // 2. Tag Filter
    if (selectedTag) {
      result = result.filter(p => pieceMatchesTopic(p, selectedTag));
    }

    // 3. Search Query (Title, subtitle, centralQuestion, observation, author, location, tags, excerpt)
    if (searchQuery.trim()) {
      result = searchPieces(searchQuery, result);
    }

    return result;
  }, [groupPieces, selectedTag, searchQuery]);

  const activeGroupInfo = editorialGroups.find(g => g.id === selectedGroup);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <div className="w-5 h-5 border-2 border-neutral-300 dark:border-neutral-700 border-t-neutral-900 dark:border-t-neutral-100 rounded-full animate-spin"></div>
        <span className="text-sm font-mono uppercase tracking-widest text-neutral-600">Loading Archive</span>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 sm:px-8 max-w-[1050px] mx-auto min-h-screen">
      {/* Discovery Header */}
      <header className="mb-10 text-center relative z-10 flex flex-col items-center">
        <h1 className="font-serif text-3xl sm:text-5xl text-neutral-900 dark:text-neutral-100 mb-3 tracking-tight">
          Explore Marrgin
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto font-serif italic mb-8">
          The public archive of poems, essays, investigations, field notes, and data.
        </p>

        {/* Universal Search Input */}
        <div className="w-full max-w-xl relative mb-8">
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-600" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, central question, location, or topic..."
            className="w-full pl-11 pr-10 py-3 rounded-2xl bg-neutral-100/80 dark:bg-neutral-900/80 border border-neutral-200/80 dark:border-neutral-800/80 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-1 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-neutral-700 dark:hover:text-neutral-200 p-1"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </header>

      {/* Mode Taxonomy Bar + Writing Subfilter + Tag Cloud */}
      <div className="space-y-8">
        {/* Primary Editorial Mode Filter */}
        <div className="border-b border-gray-200/70 dark:border-gray-800/70 pb-3">
          <nav className="flex items-center gap-6 sm:gap-8 overflow-x-auto pb-1 text-sm font-sans no-scrollbar">
            {editorialGroups.map(group => {
              const isActive = selectedGroup === group.id;
              return (
                <button
                  key={group.id}
                  onClick={() => {
                    setSelectedGroup(group.id);
                    setWritingSubfilter("all");
                  }}
                  className={`relative py-1.5 whitespace-nowrap transition-colors tracking-wide ${
                    isActive 
                      ? "text-neutral-900 dark:text-neutral-100 font-medium" 
                      : "text-neutral-600 hover:text-neutral-700 dark:hover:text-neutral-300"
                  }`}
                >
                  <span>{group.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeExploreUnderline"
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-neutral-900 dark:bg-neutral-100"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Special Writing Subfilter Header */}
        {selectedGroup === "writing" && (
          <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950/40 border border-neutral-200/70 dark:border-neutral-800/70 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <p className="font-serif italic text-sm text-neutral-700 dark:text-neutral-300">
                &ldquo;Poems, essays, and other attempts to make sense of things.&rdquo;
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm font-sans">
              {[
                { id: "all", label: "All Writing" },
                { id: "poetry", label: "Poetry" },
                { id: "essay", label: "Essays" },
              ].map(sub => (
                <button
                  key={sub.id}
                  onClick={() => setWritingSubfilter(sub.id as any)}
                  className={`px-3 py-1 rounded-full transition-colors ${
                    writingSubfilter === sub.id 
                      ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 font-medium" 
                      : "text-neutral-600 hover:text-neutral-800 dark:hover:text-neutral-200 bg-neutral-200/50 dark:bg-neutral-900/50"
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Topic / Tag Chips */}
        {topics.length > 0 && <div className="flex items-center gap-2 flex-wrap text-sm">
          <span className="text-neutral-600 font-mono text-[13px] uppercase mr-1">Filter:</span>
          {topics.map(tag => {
            const isSelected = selectedTag.toLowerCase() === tag.toLowerCase();
            return (
              <button
                key={tag}
                onClick={() => setSelectedTag(isSelected ? "" : tag)}
                className={`px-3 py-1 rounded-full transition-colors ${
                  isSelected 
                    ? "bg-amber-900 text-white dark:bg-amber-400 dark:text-neutral-950 font-medium shadow-sm" 
                    : "bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100"
                }`}
              >
                {tag}
              </button>
            );
          })}
          {selectedTag && (
            <button
              onClick={() => setSelectedTag("")}
              className="text-[13px] text-amber-900 dark:text-amber-400 hover:underline flex items-center gap-0.5 ml-2"
            >
              Clear tag
            </button>
          )}
        </div>}

        {/* Pieces Grid */}
        <div className="pt-2">
          <div className="flex justify-between items-baseline mb-6">
            <span className="text-sm font-mono tracking-widest uppercase text-neutral-600">
              {filteredPieces.length} {filteredPieces.length === 1 ? "Piece" : "Pieces"} Archived
            </span>
            {searchQuery && (
              <span className="text-sm text-neutral-600">
                Matching &ldquo;{searchQuery}&rdquo;
              </span>
            )}
          </div>

          {filteredPieces.length === 0 ? (
            <div className="py-20 text-center border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl bg-neutral-50/40 dark:bg-neutral-950/20">
              <p className="font-serif text-lg text-neutral-600 dark:text-neutral-400 mb-1">
                No pieces found matching your criteria.
              </p>
              <p className="text-sm text-neutral-600 max-w-sm mx-auto mb-4">
                Try clearing your search query or selecting a different editorial mode.
              </p>
              {(searchQuery || selectedTag) && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedTag("");
                    setSelectedGroup("all");
                  }}
                  className="text-sm font-mono uppercase tracking-widest text-amber-900 dark:text-amber-400 hover:underline"
                >
                  Reset All Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredPieces.map(piece => (
                <PieceCard key={piece.id} piece={piece} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-neutral-300 dark:border-neutral-700 border-t-neutral-900 dark:border-t-neutral-100 rounded-full animate-spin"></div>
      </div>
    }>
      <ExploreContent />
    </Suspense>
  );
}
