// One-time clean-up to run after deploying the site and before publishing firestore.rules.
//   node --env-file=.env.local scripts/prepare-database.mjs          (shows what would change)
//   node --env-file=.env.local scripts/prepare-database.mjs --apply  (makes the changes)
// 1. Marks older public pieces as published, so the public pages can still list them.
// 2. Removes email addresses from public profiles (they remain in Firebase Auth).
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { getFirestore, collection, getDocs, updateDoc, deleteField } from "firebase/firestore";

const apply = process.argv.includes("--apply");
const env = process.env;
const app = initializeApp({
  apiKey: env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
});
await signInWithEmailAndPassword(getAuth(app), env.ADMIN_SERVER_EMAIL, env.ADMIN_SERVER_PASSWORD);
const db = getFirestore(app);

for (const d of (await getDocs(collection(db, "poems"))).docs) {
  const { title, status, isVaulted, authorName } = d.data();
  if (status) continue;
  if (isVaulted === false) {
    console.log(`Mark as published: "${title}"`);
    if (apply) await updateDoc(d.ref, { status: "published" });
  } else {
    console.log(`Left alone, decide yourself: "${title}" by ${authorName} (no status or vault setting)`);
  }
}

let emails = 0;
for (const d of (await getDocs(collection(db, "users"))).docs) {
  if (!("email" in d.data())) continue;
  emails++;
  if (apply) await updateDoc(d.ref, { email: deleteField() });
}
console.log(`Profiles with an email to remove: ${emails}`);
console.log(apply ? "Done." : "Nothing changed. Add --apply to make these changes.");
process.exit(0);
