/**
 * Strict allowlist sanitiser for lesson figures.
 *
 * Figures are authored as raw SVG and injected with dangerouslySetInnerHTML, which is fine
 * while authors are us and unsafe the moment teachers can submit their own. Anything not on
 * these lists is dropped rather than escaped — an unknown tag is simply removed.
 */
const TAGS = new Set(["svg","g","path","circle","rect","line","polygon","polyline","ellipse","text","tspan","title","desc","defs","marker","use"]);
const ATTRS = new Set([
  "viewBox","xmlns","width","height","x","y","x1","y1","x2","y2","cx","cy","r","rx","ry",
  "d","points","fill","stroke","stroke-width","stroke-linecap","stroke-linejoin","stroke-dasharray",
  "font-size","font-family","font-weight","text-anchor","transform","role","aria-label","aria-hidden",
  "opacity","fill-opacity","stroke-opacity","id","class","preserveAspectRatio",
]);

const TAG_RE = /<\/?([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
const ATTR_RE = /([a-zA-Z_:][\w:.-]*)\s*=\s*("([^"]*)"|'([^']*)')/g;

export function sanitizeSvg(input) {
  if (typeof input !== "string" || !input.trim()) return "";
  let out = input.replace(/<!--[\s\S]*?-->/g, "");
  out = out.replace(TAG_RE, (match, name, attrs) => {
    const tag = String(name).toLowerCase();
    if (!TAGS.has(tag)) return "";                       // script, foreignObject, image…
    const closing = match.startsWith("</");
    const kept = [];
    ATTR_RE.lastIndex = 0;
    let m;
    while ((m = ATTR_RE.exec(attrs || ""))) {
      const attr = m[1].toLowerCase();
      const value = m[3] ?? m[4] ?? "";
      if (!ATTRS.has(attr)) continue;                    // onload, href, style, xlink:href…
      if (/javascript:|data:text\/html/i.test(value)) continue;
      kept.push(`${attr}="${value.replace(/"/g, "&quot;")}"`);
    }
    return `<${closing ? "/" : ""}${tag}${closing ? "" : kept.length ? " " + kept.join(" ") : ""}>`;
  });
  // any tag the regex could not parse (malformed) is dropped entirely
  return out.replace(/<[^>]*$/, "");
}
