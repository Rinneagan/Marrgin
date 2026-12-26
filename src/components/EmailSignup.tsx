import Link from "next/link";
import { BUTTONDOWN_USERNAME } from "@/lib/newsletter";

// Posts straight to Buttondown, so reader addresses never pass through Marrgin's own database.
// It has to stay a plain form: Buttondown may show its own check for bots after submitting.
export default function EmailSignup() {
  if (!BUTTONDOWN_USERNAME) return null;

  return (
    <section
      aria-labelledby="email-signup-heading"
      className="p-8 sm:p-10 rounded-3xl border border-gray-200/80 dark:border-gray-800/80 bg-neutral-50/50 dark:bg-neutral-950/30 text-center"
    >
      <h2 id="email-signup-heading" className="font-serif text-2xl sm:text-3xl text-neutral-900 dark:text-neutral-100 mb-2">
        New pieces, by email
      </h2>
      <p className="font-serif text-base text-neutral-600 dark:text-neutral-400 mb-6">
        Get a note when something new is published on Marrgin.
      </p>
      <form
        action={`https://buttondown.com/api/emails/embed-subscribe/${BUTTONDOWN_USERNAME}`}
        method="post"
        target="_blank"
        className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
      >
        <input type="hidden" name="embed" value="1" />
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          aria-label="Your email address"
          placeholder="Your email address"
          className="flex-1 min-w-0 bg-white dark:bg-black border border-gray-200 dark:border-gray-800 rounded-full px-5 py-3 text-base text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-black dark:focus:border-white"
        />
        <button
          type="submit"
          className="px-7 py-3 rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors text-base font-medium"
        >
          Sign up
        </button>
      </form>
      <p className="font-serif text-sm text-neutral-500 dark:text-neutral-400 mt-4">
        You&rsquo;ll be asked to confirm. Unsubscribe any time.{" "}
        <Link href="/privacy" className="underline hover:text-neutral-900 dark:hover:text-neutral-100">
          Privacy
        </Link>
      </p>
    </section>
  );
}
