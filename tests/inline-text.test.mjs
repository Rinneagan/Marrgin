import test from "node:test";
import assert from "node:assert/strict";
import { getSafeHref, parseInline, stripInline } from "../src/lib/inlineText.ts";

const link = (href, ...children) => ({ type: "link", href, children });

test("links, bold and italics", () => {
  assert.deepEqual(parseInline("See [the report](https://example.com/a_(b)) **now** or *later*."), [
    "See ",
    link("https://example.com/a_(b)", "the report"),
    " ",
    { type: "strong", children: ["now"] },
    " or ",
    { type: "em", children: ["later"] },
    ".",
  ]);
  assert.deepEqual(parseInline("***both***"), [{ type: "strong", children: [{ type: "em", children: ["both"] }] }]);
  assert.deepEqual(parseInline("**a [b](mailto:x@example.com)**"), [
    { type: "strong", children: ["a ", link("mailto:x@example.com", "b")] },
  ]);
});

test("only web and email addresses become links", () => {
  for (const address of ["javascript:alert(1)", "JaVaScRiPt:alert(1)", "data:text/html,x", "vbscript:x", "/read/1", "file:///x"]) {
    assert.equal(getSafeHref(address), null);
    assert.deepEqual(parseInline(`[x](${address})`).filter((n) => typeof n !== "string"), []);
  }
});

test("ordinary symbols and HTML stay as typed", () => {
  for (const text of ["5*3*2", "5 * 3 * 2", "a ** b", "[note]", "<b>x</b>", "||", "**", "snake_case_name"]) {
    assert.equal(parseInline(text).join(""), text);
  }
});

test("plain text drops the marks", () => {
  assert.equal(stripInline("**Bold** and [a link](https://example.com)"), "Bold and a link");
});
