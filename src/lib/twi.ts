import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { assertPieceDraftExists, getPoemById, twiDraftRef } from "./db";

// The author's own Twi version of a poem. Work in progress lives in the private editorial
// workspace, which only the admin can read. What readers see is stored on the piece itself, so
// the database rules hide it whenever the piece is a draft, archived or vaulted.
export interface TwiVersion {
  title: string;
  content: string;
}

export async function loadTwi(pieceId: string): Promise<{ draft: TwiVersion; shown: TwiVersion }> {
  const [piece, saved] = await Promise.all([getPoemById(pieceId, true), getDoc(twiDraftRef(pieceId))]);
  const shown = { title: piece?.translationTitle || "", content: piece?.translationContent || "" };
  const draft = saved.exists() ? { title: saved.data().title || "", content: saved.data().content || "" } : shown;
  return { draft, shown };
}

export const saveTwiDraft = ({ title, content }: TwiVersion, pieceId: string) =>
  setDoc(twiDraftRef(pieceId), { title, content, updatedAt: serverTimestamp() });

// Pass empty text to take the Twi version away from readers. The private draft is kept.
export async function showTwi({ title, content }: TwiVersion, pieceId: string) {
  // The piece may be too new to have been saved. It must exist as a draft first, because a piece
  // without a status counts as published.
  await assertPieceDraftExists(pieceId, "poetry", auth.currentUser?.uid, auth.currentUser?.displayName || "Author");
  await updateDoc(doc(db, "poems", pieceId), { translationTitle: title.trim(), translationContent: content.trim() });
}
