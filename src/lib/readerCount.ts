import { auth } from "./firebase";

export type ReaderEvent = "read" | "share";

export const READ_SECONDS = 10;
const ADMIN_UID = "54WZPYBFR8VIPv9qpIDn1FI0bcz1";

// Adds one to a piece's total. Only the piece and the kind of event are sent, nothing about the
// reader. The author's own visits and automated browsers are left out.
export async function countReader(pieceId: string, event: ReaderEvent) {
  try {
    await auth.authStateReady();
    if (navigator.webdriver || auth.currentUser?.uid === ADMIN_UID) return;
    await fetch("/api/reader-count", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pieceId, event }),
      keepalive: true,
    });
  } catch {
    // A missed count must never get in a reader's way
  }
}

// Counts one read once the piece has been on screen for READ_SECONDS, so people who close the page
// afterwards still count. Refreshing or reopening it in the same tab doesn't count again.
export function countReadAfterStay(pieceId: string) {
  const key = `readCounted:${pieceId}`;
  let seconds = 0;
  const timer = setInterval(() => {
    if (document.visibilityState !== "visible" || ++seconds < READ_SECONDS) return;
    clearInterval(timer);
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Storage is blocked in some browsers; count the read anyway
    }
    countReader(pieceId, "read");
  }, 1000);
  return () => clearInterval(timer);
}
