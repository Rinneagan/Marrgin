import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { FAVORITES_PATH, FAVORITES_TITLE, FavoritePoem, isWebLink } from "@/lib/favorites";
import { STARTER_FAVORITES } from "@/lib/starterFavorites";
import { restGetFavorites } from "@/lib/serverFirestoreRest";
import { SITE_URL } from "@/lib/site";

// Read on every visit, so an edit in the Writing Desk shows straight away
export const dynamic = "force-dynamic";

const description = "Favorite poems by other writers, each credited to the poet who wrote it.";

export const metadata: Metadata = {
  title: FAVORITES_TITLE,
  description,
  alternates: { canonical: FAVORITES_PATH },
  openGraph: { title: `${FAVORITES_TITLE} | Marrgin`, description, url: `${SITE_URL}${FAVORITES_PATH}` },
};

const linkClass = "text-amber-800 dark:text-amber-400 hover:underline";

const sourceLine = (poem: FavoritePoem) =>
  [
    poem.source.trim() && `From ${poem.source.trim()}`,
    poem.firstPublished && String(poem.firstPublished),
    poem.translator.trim() && `translated by ${poem.translator.trim()}`,
  ]
    .filter(Boolean)
    .join(", ");

function Poem({ poem }: { poem: FavoritePoem }) {
  const source = sourceLine(poem);
  return (
    <article id={poem.id} className="scroll-mt-20">
      <h2 className="font-serif text-4xl md:text-5xl mb-2">{poem.title}</h2>
      <p className="font-poem text-2xl italic text-amber-800 dark:text-amber-400">by {poem.poet}</p>
      {source && <p className="mt-1 text-lg text-gray-600 dark:text-gray-400">{source}</p>}

      <div className="mt-8 space-y-7 font-poem text-xl leading-relaxed text-gray-800 dark:text-gray-200">
        {poem.text.trim().split(/\n\s*\n/).map((stanza, i) => (
          <div key={i}>
            {stanza.split("\n").map((line, j) => (
              // A line too long for the screen continues indented, so it still reads as one line
              <p key={j} className="pl-6 -indent-6">{line.trim()}</p>
            ))}
          </div>
        ))}
      </div>

      {poem.showing === "excerpt" && (
        <p className="mt-6 text-lg text-gray-600 dark:text-gray-400">These lines are an excerpt.</p>
      )}
      {isWebLink(poem.link) && (
        <a
          href={poem.link}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-2 inline-flex items-center gap-1.5 text-lg ${linkClass}`}
        >
          <span>{poem.showing === "excerpt" ? "Read the full poem" : "Read more about this poem"}</span>
          <ArrowUpRight size={16} aria-hidden />
        </a>
      )}
      {poem.showing === "whole" && poem.permission.trim() && (
        <p className="mt-6 text-lg text-gray-600 dark:text-gray-400">
          Shown with permission from {poem.permission.trim()}.
        </p>
      )}

      {poem.note.trim() && (
        <div className="mt-8 pl-5 border-l-2 border-amber-800/40 dark:border-amber-400/40">
          <h3 className="font-serif text-xl mb-1">Why I chose it</h3>
          <p className="font-poem text-xl leading-relaxed whitespace-pre-line text-gray-700 dark:text-gray-300">
            {poem.note.trim()}
          </p>
        </div>
      )}
    </article>
  );
}

export default async function FavoritesPage() {
  const poems = await restGetFavorites()
    .then(saved => saved ?? STARTER_FAVORITES)
    .catch(error => {
      console.error("Failed to load favorite poems:", error);
      return null;
    });

  return (
    <div className="py-12 md:py-20 px-2 sm:px-8 max-w-[760px] mx-auto min-h-screen">
      <header className="mb-14 md:mb-20">
        <h1 className="font-serif text-5xl md:text-6xl mb-5">{FAVORITES_TITLE}</h1>
        <p className="font-poem text-xl leading-relaxed text-gray-600 dark:text-gray-400">
          Poems by other writers. Each one belongs to the poet named under its title.
        </p>
      </header>

      {!poems ? (
        <p className="font-poem text-xl">The poems couldn&rsquo;t be loaded. Please try again in a moment.</p>
      ) : poems.length === 0 ? (
        <p className="font-poem text-xl">No poems here yet.</p>
      ) : (
        <>
          {poems.length > 1 && (
            <nav aria-label="Poems on this page" className="mb-16 md:mb-24 border-y border-gray-200 dark:border-gray-800">
              <ul className="divide-y divide-gray-200 dark:divide-gray-800">
                {poems.map(poem => (
                  <li key={poem.id}>
                    <a href={`#${poem.id}`} className="group flex flex-wrap items-baseline justify-between gap-x-6 py-3">
                      <span className="font-serif text-2xl group-hover:underline">{poem.title}</span>
                      <span className="text-lg text-gray-600 dark:text-gray-400">{poem.poet}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <div className="space-y-24 md:space-y-32">
            {poems.map(poem => <Poem key={poem.id} poem={poem} />)}
          </div>
        </>
      )}

      <footer className="mt-24 pt-8 border-t border-gray-200 dark:border-gray-800 text-lg text-gray-600 dark:text-gray-400">
        Do you hold the rights to a poem here and want it changed or taken down? Write to{" "}
        <a href="mailto:ebenezer.k.b.essel@gmail.com" className={`${linkClass} break-words`}>
          ebenezer.k.b.essel@gmail.com
        </a>
        .
      </footer>
    </div>
  );
}
