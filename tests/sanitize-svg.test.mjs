import test from "node:test";
import assert from "node:assert/strict";
import { sanitizeSvg } from "../app/lib/sanitize-svg.mjs";

const CELL = '<svg viewBox="0 0 10 10" role="img" aria-label="cell"><rect x="0" y="0" width="5" height="5" fill="#fff"/><text x="1" y="9" font-size="10">nucleus</text></svg>';

test("a legitimate figure survives", () => {
  const out = sanitizeSvg(CELL);
  assert.match(out, /<svg /);
  assert.match(out, /<rect /);
  assert.match(out, /nucleus/);
});

test("script tags are removed entirely", () => {
  const out = sanitizeSvg('<svg><script>alert(1)</script><rect x="0" y="0" width="1" height="1"/></svg>');
  assert.ok(!out.toLowerCase().includes("script"));
  assert.match(out, /<rect/);
});

test("event handler attributes are dropped", () => {
  const out = sanitizeSvg('<svg onload="alert(1)"><rect onclick="steal()" width="1" height="1"/></svg>');
  assert.ok(!out.includes("onload"));
  assert.ok(!out.includes("onclick"));
});

test("foreignObject and image are not allowed", () => {
  const out = sanitizeSvg('<svg><foreignObject><body>x</body></foreignObject><image href="x.png"/></svg>');
  assert.ok(!out.includes("foreignObject"));
  assert.ok(!out.includes("<image"));
});

test("javascript: URLs inside allowed attributes are dropped", () => {
  const out = sanitizeSvg('<svg><use href="javascript:alert(1)"/></svg>');
  assert.ok(!out.includes("javascript:"));
});

test("empty or non-string input is safe", () => {
  assert.equal(sanitizeSvg(""), "");
  assert.equal(sanitizeSvg(null), "");
  assert.equal(sanitizeSvg(undefined), "");
});

test("the real Biology figure keeps its labels", () => {
  const svg = '<svg viewBox="0 0 340 190" role="img" aria-label="plant cell"><rect x="20" y="20" width="300" height="150" rx="10" fill="#EAF6E8" stroke="#2F6B2A" stroke-width="4"/><text x="86" y="148" font-size="11" font-family="sans-serif" fill="#2F6B2A">nucleus</text></svg>';
  const out = sanitizeSvg(svg);
  assert.match(out, /aria-label="plant cell"/);
  assert.match(out, /nucleus/);
  assert.match(out, /stroke-width/);
});
