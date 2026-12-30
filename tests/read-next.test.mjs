import test from "node:test";
import assert from "node:assert/strict";
import { pickReadNext } from "../src/lib/readNext.ts";

const piece = (id, mode, tags = []) => ({ id, mode, tags });
const pick = (current, published, opened = [current.id]) => {
  const { next, aside } = pickReadNext(current, published, new Set(opened));
  return [next?.id, aside?.id];
};

const flood = piece("flood", "investigation", ["flooding"]);

test("an investigation leads to an investigation, with a poem on the side", () => {
  const all = [piece("essay", "essay"), piece("poem", "poetry"), piece("note", "field-note"), flood, piece("older", "investigation")];
  assert.deepEqual(pick(flood, all), ["older", "poem"]);
});

test("the only investigation offers just the poem, never an essay as the next read", () => {
  assert.deepEqual(pick(flood, [piece("essay", "essay"), flood, piece("poem", "poetry")]), [undefined, "poem"]);
});

test("shared tags come first, but never cross to the other side", () => {
  const all = [piece("new", "investigation"), piece("tagged", "data-story", ["flooding"]), piece("taggedPoem", "poetry", ["flooding"]), flood];
  assert.deepEqual(pick(flood, all), ["tagged", "taggedPoem"]);
});

test("poems and essays never lead to reporting", () => {
  const poem = piece("p", "poetry", ["flooding"]);
  assert.deepEqual(pick(poem, [flood, piece("essay", "essay"), poem, piece("old", "poetry")]), ["old", undefined]);
  assert.deepEqual(pick(poem, [flood, poem]), [undefined, undefined]);
  assert.deepEqual(pick({ id: "untyped" }, [flood, poem]), ["p", undefined]);
});

test("opened pieces wait until everything else has been read", () => {
  const all = [piece("a", "poetry"), piece("b", "essay"), piece("c", "investigation"), flood];
  assert.deepEqual(pick(flood, all, ["flood", "a"]), ["c", "b"]);
  assert.deepEqual(pick(flood, all, ["flood", "a", "b", "c"]), ["c", "a"]);
});
