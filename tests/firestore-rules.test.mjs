// Run with: npm run test:rules (needs Java; uses a local emulator, never the live database)
import { test, before, after, beforeEach } from "node:test";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, increment, query, setDoc, updateDoc, where, writeBatch,
} from "firebase/firestore";

const ADMIN = "54WZPYBFR8VIPv9qpIDn1FI0bcz1";
let env, guest, reader, admin;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-marrgin",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
  guest = env.unauthenticatedContext().firestore();
  reader = env.authenticatedContext("reader").firestore();
  admin = env.authenticatedContext(ADMIN).firestore();
});
after(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (c) => {
    const put = (path, data) => setDoc(doc(c.firestore(), path), data);
    await put("poems/live", { status: "published", isVaulted: false, authorId: ADMIN, likesCount: 0 });
    await put("poems/legacy", { title: "no status" });
    await put("poems/draft", { status: "draft", isVaulted: false, authorId: ADMIN });
    await put("poems/vaulted", { status: "published", isVaulted: true, passphrase: "x", authorId: ADMIN });
    await put("users/old", { email: "old@example.com", followersCount: 0 });
    await put("users/clean", { displayName: "clean", followersCount: 0 });
    await put("users/reader", { displayName: "reader", followingCount: 0 });
    await put("collections/private", { authorId: "clean", isPublic: false });
    await put("collections/public", { authorId: "clean", isPublic: true });
    await put("adminNotifications/n", { type: "signup", details: "x" });
    await put("siteNotifications/n", { type: "poem", details: "x", link: "/read/live" });
    await put("statistics/global", { totalVisits: 5 });
  });
});

const published = (db, ...extra) =>
  query(collection(db, "poems"), where("status", "==", "published"), where("isVaulted", "==", false), ...extra);

test("public pages can list published pieces, by author too", async () => {
  await assertSucceeds(getDocs(published(guest)));
  await assertSucceeds(getDocs(published(guest, where("authorId", "==", ADMIN))));
  await assertSucceeds(getDocs(published(reader, where("authorId", "in", [ADMIN, "clean"]))));
  await assertSucceeds(getDoc(doc(guest, "poems/live")));
  await assertSucceeds(getDoc(doc(guest, "poems/legacy")));
});

test("stored recordings are admin-only, even for a published piece", async () => {
  const part = "editorialWorkspaces/live/readings/v1_0";
  await assertSucceeds(setDoc(doc(admin, part), { version: "v1" }));
  await assertSucceeds(getDoc(doc(admin, part)));
  for (const db of [guest, reader]) {
    await assertFails(getDoc(doc(db, part)));
    await assertFails(getDocs(collection(db, "editorialWorkspaces/live/readings")));
    await assertFails(setDoc(doc(db, part), { version: "v2" }));
    await assertFails(updateDoc(doc(db, "poems/live"), { reading: { version: "v2" } }));
  }
});

test("drafts and vaulted pieces are admin-only", async () => {
  for (const db of [guest, reader]) {
    await assertFails(getDoc(doc(db, "poems/draft")));
    await assertFails(getDoc(doc(db, "poems/vaulted")));
    await assertFails(getDocs(collection(db, "poems")));
    await assertFails(getDocs(query(collection(db, "poems"), where("passphrase", "==", "x"))));
  }
  await assertSucceeds(getDocs(collection(admin, "poems")));
});

test("an unfinished Twi version is admin-only, even for a published poem", async () => {
  const draft = "editorialWorkspaces/live/translations/twi";
  await assertSucceeds(setDoc(doc(admin, draft), { content: "x" }));
  await assertSucceeds(getDoc(doc(admin, draft)));
  for (const db of [guest, reader]) {
    await assertFails(getDoc(doc(db, draft)));
    await assertFails(getDocs(collection(db, "editorialWorkspaces/live/translations")));
    await assertFails(setDoc(doc(db, draft), { content: "y" }));
    await assertFails(updateDoc(doc(db, "poems/live"), { translationContent: "y" }));
  }
});

test("the user list and stored emails are private", async () => {
  await assertFails(getDocs(collection(reader, "users")));
  await assertFails(getDoc(doc(guest, "users/old")));
  await assertSucceeds(getDoc(doc(guest, "users/clean")));
  await assertSucceeds(getDocs(collection(admin, "users")));
  const fresh = env.authenticatedContext("fresh").firestore();
  await assertSucceeds(getDoc(doc(fresh, "users/fresh")));
  await assertFails(setDoc(doc(fresh, "users/fresh"), { email: "a@example.com" }));
  await assertSucceeds(setDoc(doc(fresh, "users/fresh"), { displayName: "fresh" }));
});

test("following works, but only as yourself and one at a time", async () => {
  const follow = (db, me, by) => {
    const b = writeBatch(db);
    b.set(doc(db, `users/${me}/following/clean`), {});
    b.set(doc(db, `users/clean/followers/${me}`), {});
    b.update(doc(db, `users/${me}`), { followingCount: increment(1) });
    b.update(doc(db, "users/clean"), { followersCount: increment(by) });
    return b.commit();
  };
  await assertFails(follow(reader, "reader", 50));
  await assertSucceeds(follow(reader, "reader", 1));
  await assertFails(setDoc(doc(reader, "users/clean/followers/other"), {}));
  await assertFails(updateDoc(doc(reader, "users/clean"), { displayName: "hacked" }));
});

test("private anthologies stay private", async () => {
  await assertFails(getDoc(doc(guest, "collections/private")));
  await assertSucceeds(getDoc(doc(guest, "collections/public")));
  const mine = where("authorId", "==", "clean");
  await assertFails(getDocs(query(collection(guest, "collections"), mine)));
  await assertSucceeds(getDocs(query(collection(guest, "collections"), mine, where("isPublic", "==", true))));
  const owner = env.authenticatedContext("clean").firestore();
  await assertSucceeds(getDocs(query(collection(owner, "collections"), mine)));
});

test("visitors can report a visit but not read or tamper with admin data", async () => {
  const visit = { type: "visit", details: "A new visitor arrived on Marrgin", isRead: false };
  await assertSucceeds(addDoc(collection(guest, "adminNotifications"), visit));
  await assertFails(addDoc(collection(guest, "adminNotifications"), { ...visit, type: "spam" }));
  await assertFails(getDocs(collection(guest, "adminNotifications")));
  await assertFails(deleteDoc(doc(guest, "adminNotifications/n")));
  await assertSucceeds(getDocs(collection(admin, "adminNotifications")));

  const stats = (db) => doc(db, "statistics/global");
  await assertSucceeds(setDoc(stats(guest), { totalVisits: increment(1) }, { merge: true }));
  await assertSucceeds(setDoc(stats(reader), { totalComments: increment(1) }, { merge: true }));
  await assertFails(setDoc(stats(guest), { totalVisits: 0 }, { merge: true }));
  await assertFails(getDoc(stats(guest)));
  await env.withSecurityRulesDisabled((c) => deleteDoc(doc(c.firestore(), "statistics/global")));
  await assertSucceeds(setDoc(stats(guest), { totalVisits: increment(1) }, { merge: true }));
});

test("site and reply notifications cannot be forged into other links", async () => {
  const note = { type: "comment", details: "New comment", link: "/read/live" };
  await assertSucceeds(getDocs(collection(guest, "siteNotifications")));
  await assertSucceeds(addDoc(collection(reader, "siteNotifications"), note));
  await assertFails(addDoc(collection(guest, "siteNotifications"), note));
  await assertFails(addDoc(collection(reader, "siteNotifications"), { ...note, link: "https://bad.example" }));
  await assertFails(deleteDoc(doc(reader, "siteNotifications/n")));
  await assertSucceeds(addDoc(collection(admin, "siteNotifications"), { ...note, type: "poem" }));
  await assertSucceeds(addDoc(collection(reader, "users/clean/notifications"), { ...note, type: "reply", isRead: false }));
  await assertFails(getDocs(collection(reader, "users/clean/notifications")));
});

test("likes and read counters still work for readers", async () => {
  const like = writeBatch(reader);
  like.set(doc(reader, "poems/live/likes/reader"), {});
  like.update(doc(reader, "poems/live"), { likesCount: increment(1) });
  await assertSucceeds(like.commit());
  await assertSucceeds(updateDoc(doc(guest, "poems/live"), { readsCount: increment(1) }));
  await assertFails(updateDoc(doc(reader, "poems/live"), { title: "hacked" }));
});
