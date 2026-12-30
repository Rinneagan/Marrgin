import test from "node:test";
import assert from "node:assert/strict";
import { pickReadNext } from "../src/lib/readNext.ts";

const piece = (id, mode, tags = []) => ({ id, mode, tags });
const next = (current, published, opened = [current.id]) => pickReadNext(current, published, new Set(opened))?.id;

const flood = piece("flood", "investigation", ["flooding"]);

test("shared tags come first", () => {
  assert.equal(next(flood, [piece("new", "investigation"), piece("tagged", "poetry", ["flooding"]), flood]), "tagged");
});

test("then the same kind of piece, then the most recent", () => {
  assert.equal(next(flood, [piece("essay", "essay"), flood, piece("other", "investigation")]), "other");
  assert.equal(next(piece("p", "poetry"), [piece("new", "poetry"), piece("p", "poetry"), piece("old", "poetry")]), "new");
});

test("reporting is followed by prose before poems", () => {
  assert.equal(next(flood, [piece("poem", "poetry"), piece("essay", "essay"), flood]), "essay");
});

test("opened pieces wait until everything else has been read", () => {
  const all = [piece("a", "essay"), piece("b", "poetry"), flood];
  assert.equal(next(flood, all, ["flood", "a"]), "b");
  assert.equal(next(flood, all, ["flood", "a", "b"]), "a");
});
