import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Approved artwork, pinned by its exact bytes as a fixture.
 *
 * The production assets live in a private bucket reached through the Worker, which is not
 * available to CI. These fixtures are the same files that were uploaded, so the properties
 * that matter — real WebP, real dimensions, under the weight budget — are verifiable without
 * R2 credentials. Nothing here needs the network.
 */
const DIR = join(process.cwd(), "tests/fixtures/artwork");
const AT = {
  pupils: join(DIR, "pupils-v1.webp"),
  adults: join(DIR, "adults-v1.webp"),
};

/** RIFF....WEBP container, with the VP8 dimensions read from the bitstream header. */
function readWebp(file) {
  const buf = readFileSync(file);
  assert.equal(buf.toString("ascii", 0, 4), "RIFF", `${file} is not a RIFF container`);
  assert.equal(buf.toString("ascii", 8, 12), "WEBP", `${file} is not WebP`);
  const chunk = buf.toString("ascii", 12, 16);
  let width = null;
  let height = null;
  if (chunk === "VP8X") {
    width = 1 + buf.readUIntLE(24, 3);
    height = 1 + buf.readUIntLE(27, 3);
  } else if (chunk === "VP8 ") {
    const start = 20 + 6; // frame header, then the 3-byte start code
    width = buf.readUInt16LE(start) & 0x3fff;
    height = buf.readUInt16LE(start + 2) & 0x3fff;
  } else if (chunk === "VP8L") {
    const b = buf.readUInt32LE(21);
    width = (b & 0x3fff) + 1;
    height = ((b >> 14) & 0x3fff) + 1;
  }
  return { bytes: buf.length, chunk, width, height };
}

test("both approved illustrations exist as fixtures", () => {
  for (const [name, file] of Object.entries(AT)) {
    assert.ok(existsSync(file), `missing fixture: ${name}`);
  }
});

test("fixtures decode as WebP at the 2:1 hero ratio", () => {
  for (const [name, file] of Object.entries(AT)) {
    const meta = readWebp(file);
    assert.ok(meta.width > 0 && meta.height > 0, `${name} has no readable dimensions`);
    assert.equal(meta.width / meta.height, 2, `${name} is not 2:1 (${meta.width}x${meta.height})`);
    assert.equal(meta.width, 1280, `${name} width drifted from the approved asset`);
  }
});

test("each asset stays inside the 80 KB budget", () => {
  for (const [name, file] of Object.entries(AT)) {
    const kb = statSync(file).size / 1024;
    assert.ok(kb < 80, `${name} is ${kb.toFixed(1)} KB, over the 80 KB budget`);
  }
});

test("the homepage preserves all three original SVG stick illustrations and the school pages retain approved media", () => {
  const home = readFileSync("app/page.tsx", "utf8");
  const school = readFileSync("app/components/school-page.tsx", "utf8");
  assert.match(home, /<DoorArt kind=\{door\.art\}/, "homepage must render the original stick illustrations");
  assert.match(home, /kind === "parents"/, "missing parent stick illustration");
  assert.match(home, /kind === "students"/, "missing student stick illustration");
  assert.match(home, /kind === "school"/, "missing school illustration");
  assert.doesNotMatch(home, /\/media\/campus\/(?:pupils|adults)-v1\.webp/, "homepage must not substitute other artwork");
  assert.match(school, /\/media\/campus\/pupils-v1\.webp/, "school pages are missing the pupils artwork");
  assert.match(school, /\/media\/campus\/adults-v1\.webp/, "secondary is missing the adults artwork");
});

test("every artwork image declares intrinsic size, so nothing shifts while loading", () => {
  for (const file of ["app/page.tsx", "app/components/school-page.tsx"]) {
    const source = readFileSync(file, "utf8");
    const images = source.match(/<img[^>]*campus\/[^>]*>/g) ?? [];
    for (const img of images) {
      assert.match(img, /width=\{?1280\}?/, `${file}: an artwork image has no width`);
      assert.match(img, /height=\{?640\}?/, `${file}: an artwork image has no height`);
      assert.match(img, /alt=/, `${file}: an artwork image has no alt text`);
    }
  }
});

test("the stylesheet holds the ratio and prevents cropping or overflow", () => {
  const css = readFileSync("app/globals.css", "utf8") + "\n" + readFileSync("app/school-pages.css", "utf8");
  assert.match(css, /\.school-banner-art img[^{]*\{[^}]*aspect-ratio:\s*2\s*\/\s*1/, "no 2:1 box on school art");
  assert.match(css, /object-fit:\s*contain/, "faces can be cropped without object-fit: contain");
  assert.match(css, /\.home-page \.door-art\s*\{[^}]*width:\s*min\(100%,260px\)/, "homepage stick SVG sizing is missing");
});
