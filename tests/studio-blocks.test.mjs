import test from "node:test";
import assert from "node:assert/strict";
import { parseContentToBlocks, serializeBlocksToContent, unprotectParagraphs } from "../src/lib/studioBlocks.ts";

const save = (...blocks) =>
  serializeBlocksToContent(blocks.map((block, i) => ({ id: String(i), content: "", ...block })), "essay");
const reload = (content) => parseContentToBlocks(content, "essay").map(({ id, ...block }) => block);
const saveAndReload = (...blocks) => reload(save(...blocks));

for (const text of [
  "1935. Accra flooded",
  "1. The first flood",
  "- not a list",
  "* not a list",
  "# not a heading",
  "## not a heading",
  "### not a heading",
  "> not a quote",
  "---",
  "![not a picture](x)",
  "| a | b |\n| --- | --- |",
  "\\- typed with a backslash",
  "\\\\## typed with two",
  "  - indented",
  "Two lines\n- in one paragraph",
]) {
  test(`a paragraph survives saving: ${JSON.stringify(text)}`, () => {
    const expected = [{ type: "paragraph", content: text }];
    assert.deepEqual(saveAndReload(expected[0]), expected);
    // Saving again must not add anything either
    assert.deepEqual(saveAndReload(...saveAndReload(expected[0])), expected);
  });
}

test("a year already saved without protection still opens as a paragraph", () => {
  assert.deepEqual(reload("1935. Accra flooded"), [{ type: "paragraph", content: "1935. Accra flooded" }]);
});

test("ordinary paragraphs are saved exactly as typed", () => {
  assert.equal(save({ type: "paragraph", content: "1935. Accra flooded" }), "1935. Accra flooded");
});

test("lists, headings, quotes, callouts and dividers survive saving", () => {
  const blocks = [
    { type: "heading2", content: "Heading" },
    { type: "bullet-list", content: "first item\nsecond item" },
    { type: "numbered-list", content: "1935. a year in a list\nsecond" },
    { type: "blockquote", content: "one\ntwo" },
    { type: "callout", content: "Water at the gate" },
    { type: "divider", content: "---" },
  ];
  assert.deepEqual(saveAndReload(...blocks), blocks);
});

test("tables survive saving, whatever is typed in the cells", () => {
  const rows = [["Year", "Rain | mm"], ["1935", "a\\b"], ["", "ends with \\"]];
  assert.deepEqual(saveAndReload({ type: "table", meta: { rows } }), [{ type: "table", content: "", meta: { rows } }]);
});

test("an empty table is not saved", () => {
  assert.equal(save({ type: "table", meta: { rows: [["", ""], ["", ""]] } }), "");
});

test("a picture caption can hold a link", () => {
  const [picture] = reload("![Photo: [Ama](https://example.com)](https://example.com/a.jpg)");
  assert.equal(picture.meta.caption, "Photo: [Ama](https://example.com)");
  assert.equal(picture.meta.url, "https://example.com/a.jpg");
});

test("prose turned into a poem loses the protecting backslash", () => {
  assert.equal(unprotectParagraphs(save({ type: "paragraph", content: "- a dash" }), "essay"), "- a dash");
  assert.equal(unprotectParagraphs("\\- kept in a poem", "poetry"), "\\- kept in a poem");
});

const photo = { type: "image", content: "https://example.com/a.jpg" };
const photoMeta = { url: "https://example.com/a.jpg", caption: "Accra, 2024. Photo: [Ama](https://example.com/ama)" };

test("a picture keeps its description apart from its caption", () => {
  for (const alt of ["A van in brown water", 'A sign saying "Stop" (bent)', "See [the map](https://example.com)"]) {
    const [saved] = saveAndReload({ ...photo, meta: { ...photoMeta, alt } });
    assert.deepEqual(saved, { ...photo, meta: { ...photoMeta, alt: alt.replace("](", "] (") } });
    assert.deepEqual(saveAndReload(saved), [saved]);
  }
});

test("a picture without a description is saved as before", () => {
  const old = "![Accra, 2024](https://example.com/a_(1).jpg)";
  assert.equal(save(...reload(old)), old);
  assert.equal(reload(old)[0].meta.alt, "");
});
