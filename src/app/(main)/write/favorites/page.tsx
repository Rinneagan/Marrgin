"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getFavorites, saveFavorites } from "@/lib/db";
import {
  FAVORITES_PATH, FAVORITES_TITLE, FavoritePoem, MAX_EXCERPT_LINES,
  favoriteProblem, isOutOfCopyright, newFavorite,
} from "@/lib/favorites";

const SINGLE_ADMIN_UID = "54WZPYBFR8VIPv9qpIDn1FI0bcz1";

const primaryButton =
  "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 text-base font-medium hover:opacity-90 transition-opacity disabled:opacity-40";
const quietButton =
  "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-gray-300 dark:border-gray-700 text-neutral-700 dark:text-neutral-300 text-base font-medium hover:border-neutral-500 transition-colors disabled:opacity-40";
const iconButton =
  "p-2.5 rounded-full text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors disabled:opacity-30";
const inputClass =
  "w-full bg-transparent border border-gray-300 dark:border-gray-700 rounded-xl px-4 py-2.5 text-lg text-neutral-900 dark:text-neutral-100 outline-none focus:border-neutral-900 dark:focus:border-neutral-100 transition-colors";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-base font-medium text-neutral-700 dark:text-neutral-300 mb-1">
        {label}
        {hint && <span className="font-normal text-neutral-500"> {hint}</span>}
      </span>
      {children}
    </label>
  );
}

function PoemForm({ initial, isBusy, saveError, onSave, onCancel }: {
  initial: FavoritePoem;
  isBusy: boolean;
  saveError: string;
  onSave: (poem: FavoritePoem) => void;
  onCancel: () => void;
}) {
  const [poem, setPoem] = useState(initial);
  const [problem, setProblem] = useState<string | null>(null);

  const edit = (change: Partial<FavoritePoem>) => {
    setPoem(current => ({ ...current, ...change }));
    setProblem(null);
  };

  const text = (key: "title" | "poet" | "source" | "translator" | "link" | "permission") => ({
    type: "text",
    value: poem[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => edit({ [key]: e.target.value }),
    className: inputClass,
  });

  const year = (key: "poetDied" | "firstPublished" | "translatorDied") => ({
    type: "text",
    inputMode: "numeric" as const,
    maxLength: 4,
    value: poem[key] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      edit({ [key]: Number(e.target.value.replace(/\D/g, "")) || null }),
    className: inputClass,
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const ready = { ...poem, link: poem.link.trim() };
    const found = favoriteProblem(ready);
    setProblem(found);
    if (!found) onSave(ready);
  };

  const isFree = isOutOfCopyright(poem);
  const message = problem || saveError;

  return (
    <form onSubmit={submit} className="space-y-5">
      <h2 className="font-serif text-3xl">{initial.title || "Add a poem"}</h2>

      <div className="grid sm:grid-cols-2 gap-5">
        <Field label="Title"><input {...text("title")} /></Field>
        <Field label="Poet"><input {...text("poet")} /></Field>
        <Field label="Year the poet died" hint="(leave empty if living)"><input {...year("poetDied")} /></Field>
        <Field label="Year first published"><input {...year("firstPublished")} /></Field>
        <Field label="Book or magazine it comes from" hint="(optional)"><input {...text("source")} /></Field>
        <Field label="Translator" hint="(if translated)"><input {...text("translator")} /></Field>
        {poem.translator.trim() && (
          <Field label="Year the translator died" hint="(leave empty if living)"><input {...year("translatorDied")} /></Field>
        )}
      </div>

      <fieldset className="space-y-2">
        <legend className="text-base font-medium text-neutral-700 dark:text-neutral-300 mb-1">How much to show</legend>
        {([
          ["excerpt", `A few lines, up to ${MAX_EXCERPT_LINES}, with a link to the full poem`],
          ["whole", "The whole poem"],
        ] as const).map(([value, label]) => (
          <label key={value} className="flex items-center gap-3 text-lg cursor-pointer">
            <input
              type="radio"
              name="showing"
              checked={poem.showing === value}
              onChange={() => edit({ showing: value })}
              className="w-5 h-5 accent-black dark:accent-white"
            />
            {label}
          </label>
        ))}
        <p className="text-base text-neutral-500">
          {isFree
            ? "Copyright on this poem has ended, so you can show all of it."
            : "Going by these dates, this poem may still be in copyright. Showing all of it needs permission."}
        </p>
      </fieldset>

      {poem.showing === "whole" && !isFree && (
        <Field label="Who gave you permission" hint="(readers will see this)"><input {...text("permission")} /></Field>
      )}

      <Field label={poem.showing === "whole" ? "The poem" : "The lines"} hint="(leave an empty line between stanzas)">
        <textarea
          value={poem.text}
          onChange={e => edit({ text: e.target.value })}
          rows={poem.showing === "whole" ? 14 : 6}
          className={`${inputClass} font-poem leading-relaxed`}
        />
      </Field>
      <Field label="Link to the full poem" hint={poem.showing === "whole" ? "(optional)" : undefined}>
        <input {...text("link")} inputMode="url" placeholder="https://" />
      </Field>
      <Field label="Why I chose it" hint="(optional, in your own words)">
        <textarea value={poem.note} onChange={e => edit({ note: e.target.value })} rows={3} className={`${inputClass} font-poem`} />
      </Field>

      {message && <p role="alert" className="text-lg text-rose-700 dark:text-rose-400">{message}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={isBusy} className={primaryButton}>{isBusy ? "Saving..." : "Save and show"}</button>
        <button type="button" onClick={onCancel} disabled={isBusy} className={quietButton}>Cancel</button>
      </div>
    </form>
  );
}

export default function EditFavoritesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const isAdmin = user?.uid === SINGLE_ADMIN_UID;

  const [poems, setPoems] = useState<FavoritePoem[] | null>(null);
  const [editing, setEditing] = useState<FavoritePoem | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (loading) return;
    if (!isAdmin) {
      router.push("/home");
      return;
    }
    getFavorites().then(setPoems).catch(e => {
      console.error("Failed to load favorite poems:", e);
      setError("Your poems couldn't be loaded. Check your connection and open this page again.");
    });
  }, [loading, isAdmin, router]);

  if (!isAdmin) return null;

  const save = async (next: FavoritePoem[]) => {
    setIsBusy(true);
    setError("");
    try {
      await saveFavorites(next);
      setPoems(next);
      setEditing(null);
      setRemoving(null);
    } catch (e) {
      console.error("Failed to save favorite poems:", e);
      setError("That didn't save. Check your connection and try again.");
    } finally {
      setIsBusy(false);
    }
  };

  const savePoem = (poem: FavoritePoem) => {
    const list = poems ?? [];
    save(list.some(p => p.id === poem.id) ? list.map(p => (p.id === poem.id ? poem : p)) : [...list, poem]);
  };

  const move = (index: number, by: 1 | -1) => {
    const next = [...(poems ?? [])];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    save(next);
  };

  const open = (poem: FavoritePoem | null) => {
    setError("");
    setRemoving(null);
    setEditing(poem);
  };

  return (
    <div className="max-w-3xl mx-auto px-2 sm:px-8 py-10">
      {editing ? (
        <PoemForm
          key={editing.id}
          initial={editing}
          isBusy={isBusy}
          saveError={error}
          onSave={savePoem}
          onCancel={() => open(null)}
        />
      ) : (
        <>
          <Link href="/write" className="inline-flex items-center gap-1.5 text-base text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 mb-6">
            <ArrowLeft size={16} aria-hidden /> Writing Desk
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h1 className="font-serif text-4xl">{FAVORITES_TITLE}</h1>
              <Link href={FAVORITES_PATH} className="text-lg text-amber-800 dark:text-amber-400 hover:underline">
                See it as readers do
              </Link>
            </div>
            <button onClick={() => open(newFavorite())} disabled={!poems || isBusy} className={primaryButton}>
              <Plus size={16} aria-hidden /> Add a poem
            </button>
          </div>

          {error && <p role="alert" className="mb-6 text-lg text-rose-700 dark:text-rose-400">{error}</p>}
          {!poems && !error && <p className="text-lg text-neutral-500">Loading...</p>}
          {poems?.length === 0 && <p className="text-lg text-neutral-500">No poems yet.</p>}

          <ul className="divide-y divide-gray-200 dark:divide-gray-800">
            {poems?.map((poem, i) => (
              <li key={poem.id} className="py-4 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-serif text-2xl">{poem.title}</p>
                  <p className="text-lg text-neutral-500">
                    {poem.poet}{poem.showing === "excerpt" && ", a few lines"}
                  </p>
                </div>
                {removing === poem.id ? (
                  <div className="flex items-center gap-2">
                    <button onClick={() => save(poems.filter(p => p.id !== poem.id))} disabled={isBusy} className={primaryButton}>
                      Remove
                    </button>
                    <button onClick={() => setRemoving(null)} disabled={isBusy} className={quietButton}>Keep</button>
                  </div>
                ) : (
                  <div className="flex items-center">
                    <button onClick={() => move(i, -1)} disabled={isBusy || i === 0} aria-label={`Move ${poem.title} up`} className={iconButton}><ArrowUp size={18} /></button>
                    <button onClick={() => move(i, 1)} disabled={isBusy || i === poems.length - 1} aria-label={`Move ${poem.title} down`} className={iconButton}><ArrowDown size={18} /></button>
                    <button onClick={() => open(poem)} disabled={isBusy} aria-label={`Edit ${poem.title}`} className={iconButton}><Pencil size={18} /></button>
                    <button onClick={() => setRemoving(poem.id)} disabled={isBusy} aria-label={`Remove ${poem.title}`} className={iconButton}><Trash2 size={18} /></button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
