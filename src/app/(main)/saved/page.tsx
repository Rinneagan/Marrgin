"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PieceCard from "@/components/PieceCard";
import { useAuth } from "@/context/AuthContext";
import { getBookmarkedPieces, Piece } from "@/lib/db";

const linkClass = "text-amber-800 dark:text-amber-400 hover:underline";

export default function SavedPage() {
  const { user, loading: authLoading } = useAuth();
  const [pieces, setPieces] = useState<Piece[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setPieces(null);
    setFailed(false);
    getBookmarkedPieces(user.uid)
      .then(saved => active && setPieces(saved))
      .catch(error => {
        console.error("Failed to load saved pieces:", error);
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const renderContent = () => {
    if (!authLoading && !user) {
      return (
        <p>
          <Link href="/login" className={linkClass}>Sign in</Link> to see the pieces you saved.
        </p>
      );
    }
    if (failed) return <p role="alert">Your saved pieces didn&apos;t load. Refresh the page to try again.</p>;
    if (!pieces) return <p role="status">Loading your saved pieces...</p>;
    if (pieces.length === 0) {
      return (
        <p>
          Nothing saved yet. Press the bookmark on any piece and it will be here.{" "}
          <Link href="/explore" className={linkClass}>Find something to read</Link>
        </p>
      );
    }
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {pieces.map(piece => <PieceCard key={piece.id} piece={piece} />)}
      </div>
    );
  };

  return (
    <div className="py-12 px-4 sm:px-8 max-w-[1050px] mx-auto min-h-screen text-lg text-gray-700 dark:text-gray-300">
      <h1 className="font-serif text-4xl md:text-5xl text-neutral-900 dark:text-neutral-100 mb-10">Saved</h1>
      {renderContent()}
    </div>
  );
}
