import type { EditorialMode } from "@/lib/db";

// A light fog along the bottom of poem and essay covers. News photographs are shown as they are.
export default function CoverFog({ mode = "poetry" }: { mode?: EditorialMode }) {
  if (mode !== "poetry" && mode !== "essay") return null;
  return (
    <div
      data-cover-fog
      className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#fdfbf7]/50 dark:from-[#0a0a0a]/50 via-transparent to-transparent"
    />
  );
}
