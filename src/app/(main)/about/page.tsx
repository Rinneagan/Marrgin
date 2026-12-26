import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { Feather, Wind, BookOpen, User, Mail, ArrowUpRight } from "lucide-react";

const description =
  "Marrgin is an independent publication by Ebenezer Essel, observing Ghana through poems, essays, reporting, fieldwork and evidence.";

export const metadata: Metadata = {
  title: "About",
  description,
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About | Marrgin",
    description,
    url: `${SITE_URL}/about`,
  },
};

// The four desks, matching the homepage and the ?mode= filter on Explore
const desks = [
  {
    name: "Writing",
    href: "/explore?mode=writing",
    text: "Poems and personal essays. Memory, feeling, and attempts to make sense of things.",
  },
  {
    name: "Investigations",
    href: "/explore?mode=investigation",
    text: "Longer pieces that begin with one question about water, land, waste or power, and follow the evidence.",
  },
  {
    name: "Field Notes",
    href: "/explore?mode=field-note",
    text: "Short records of a place: what was seen, what was heard, and what is still only a guess.",
  },
  {
    name: "Data Stories",
    href: "/explore?mode=data-story",
    text: "Measurements and maps, with the sources and the limits of the numbers shown.",
  },
];

const headingClass = "font-serif text-4xl mb-6";
const bodyClass = "font-poem text-xl leading-loose text-gray-700 dark:text-gray-300";
const linkClass = "text-amber-800 dark:text-amber-400 hover:underline";

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Feather;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col md:flex-row gap-6 md:gap-12 items-start">
      <div className="w-16 h-16 rounded-full bg-accent/10 dark:bg-white/10 flex items-center justify-center flex-shrink-0 mt-2">
        <Icon className="text-accent dark:text-gray-200" size={28} />
      </div>
      <div className="flex-1 min-w-0">
        <h2 className={headingClass}>{title}</h2>
        {children}
      </div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <div className="py-16 md:py-24 px-2 sm:px-8 max-w-[800px] mx-auto min-h-screen">
      <div className="text-center mb-20 md:mb-24">
        <h1 className="font-serif text-5xl md:text-6xl mb-6">About Marrgin</h1>
        <p className="text-xl text-secondary dark:text-gray-400 max-w-lg mx-auto font-poem italic">
          Writing from where things happen.
        </p>
      </div>

      <div className="space-y-20 md:space-y-24">
        <Section icon={Feather} title="What Marrgin is">
          <p className={bodyClass}>
            Marrgin is an independent publication observing Ghana through writing, reporting, fieldwork and evidence. It is not a company or an NGO. One person writes and edits it.
          </p>
          <p className={`${bodyClass} mt-6`}>
            Poems sit beside investigations here on purpose. A poem and a report can start from the same river and ask it different questions.
          </p>
        </Section>

        <Section icon={User} title="Who writes it">
          <p className={`${bodyClass} mb-6`}>
            I&rsquo;m Ebenezer Essel, and I&rsquo;m from Kumasi, in Ghana.
          </p>
          <p className={`${bodyClass} mb-6`}>
            Writing makes me feel things, emotions I can&rsquo;t explain. It&rsquo;s also how I stop overthinking. When it starts, I write, and it helps a lot.
          </p>
          <p className={`${bodyClass} mb-6`}>
            Then I thought it would be fun to put all my thoughts somewhere, so I could come back to them whenever I want, and give other people a chance to see them too.
          </p>
          <a
            href="https://ebenezeressel.netlify.app"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 text-lg ${linkClass}`}
          >
            <span>See my other work</span>
            <ArrowUpRight size={16} />
          </a>
        </Section>

        <Section icon={BookOpen} title="What you’ll find here">
          <ul className="space-y-6">
            {desks.map(desk => (
              <li key={desk.name}>
                <Link href={desk.href} className={`font-serif text-2xl ${linkClass}`}>
                  {desk.name}
                </Link>
                <p className="font-poem text-xl leading-relaxed text-gray-700 dark:text-gray-300 mt-1">
                  {desk.text}
                </p>
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={Wind} title="Room to read">
          <p className={bodyClass}>
            No algorithm decides what you see. Pieces appear by date or are chosen by hand, and you can take them at your own pace. Zen Mode clears everything off the screen except the words.
          </p>
        </Section>

        <Section icon={Mail} title="Get in touch">
          <p className={bodyClass}>
            If something here is wrong, or there is something Marrgin should look at, write to{" "}
            <a href="mailto:ebenezer.k.b.essel@gmail.com" className={`${linkClass} break-words`}>
              ebenezer.k.b.essel@gmail.com
            </a>
            .
          </p>
        </Section>
      </div>

      <div className="mt-24 md:mt-32 text-center border-t border-gray-200 dark:border-gray-800 pt-16">
        <Link href="/explore" className="font-serif text-2xl hover:underline">
          Start reading
        </Link>
      </div>
    </div>
  );
}
