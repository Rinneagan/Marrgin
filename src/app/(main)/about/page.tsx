import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { Feather, Wind, Shield, User, ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "The Manifesto & About",
  description: "Marrgin is an independent publication created and edited by Ebenezer Essel — observing, questioning, and documenting the world through Ghanaian environmental reporting, evidence, personal essays, and poetry.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "The Manifesto & About | Marrgin",
    description: "A quiet corner of the internet for words that matter. Marrgin is an independent publication observing Ghana through writing, reporting, fieldwork, and evidence.",
    url: `${SITE_URL}/about`,
  },
};

export default function AboutPage() {
  return (
    <div className="py-24 px-8 max-w-[800px] mx-auto min-h-screen">
      <div className="text-center mb-24">
        <h1 className="font-serif text-6xl mb-6">The Manifesto</h1>
        <p className="text-xl text-secondary max-w-lg mx-auto font-poem italic">
          "A quiet corner of the internet for words that matter."
        </p>
      </div>

      <div className="space-y-24">
        <section className="flex flex-col md:flex-row gap-12 items-start">
          <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0 mt-2">
            <Feather className="text-accent" size={28} />
          </div>
          <div>
            <h2 className="font-serif text-4xl mb-6">No Algorithms. Just Poetry.</h2>
            <p className="font-poem text-xl leading-loose text-gray-700 dark:text-gray-300">
              The modern internet is a loud, chaotic machine designed to steal your attention. Algorithms reward controversy, speed, and volume. 
              <br/><br/>
              Marrgin was built as a sanctuary. There are no algorithms here determining what you should feel. We believe poetry requires silence to be heard. We surface poetry chronologically, and by curation, allowing you to discover verses at your own pace.
            </p>
          </div>
        </section>

        <section className="flex flex-col md:flex-row gap-12 items-start">
          <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0 mt-2">
            <Wind className="text-accent" size={28} />
          </div>
          <div>
            <h2 className="font-serif text-4xl mb-6">The Living Canvas</h2>
            <p className="font-poem text-xl leading-loose text-gray-700 dark:text-gray-300">
              Poetry is not static. It breathes. We designed Marrgin to be a living canvas for words. From the undulating particle rings that react to your presence, to the Zen Mode that breathes with the rhythm of the poem, every pixel of this platform was engineered to amplify the emotional weight of the text.
            </p>
          </div>
        </section>

        <section className="flex flex-col md:flex-row gap-12 items-start">
          <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0 mt-2">
            <Shield className="text-accent" size={28} />
          </div>
          <div>
            <h2 className="font-serif text-4xl mb-6">A Safe Harbor</h2>
            <p className="font-poem text-xl leading-loose text-gray-700 dark:text-gray-300">
              Your words are yours. Marrgin is built on a foundation of privacy and ownership. The Secret Vault allows you to lock away verses meant only for specific eyes, protected by your own passphrase. No scrapers, no noise. Just your thoughts, kept safe.
            </p>
          </div>
        </section>
        <section className="flex flex-col md:flex-row gap-12 items-start">
          <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0 mt-2">
            <User className="text-accent" size={28} />
          </div>
          <div>
            <h2 className="font-serif text-4xl mb-6">Founder & Editor</h2>
            <p className="font-poem text-xl leading-loose text-gray-700 dark:text-gray-300 mb-6">
              Marrgin is created and edited by Ebenezer Essel—a home for observing, questioning, and documenting the world through Ghanaian environmental reporting, evidence, personal essays, and poetry.
            </p>
            <a 
              href="https://ebenezeressel.netlify.app"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 border border-amber-600/30 bg-amber-500/5 hover:bg-amber-500/10 px-4 py-2.5 rounded-full transition-all group"
            >
              <span>Explore Personal Portfolio & Work — ebenezeressel.netlify.app</span>
              <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>
        </section>
      </div>

      <div className="mt-32 text-center border-t border-gray-200 dark:border-gray-800 pt-16">
        <h3 className="font-serif text-2xl mb-4">Welcome to Marrgin.</h3>
        <p className="text-secondary">Take a deep breath. Start reading.</p>
      </div>
    </div>
  );
}
