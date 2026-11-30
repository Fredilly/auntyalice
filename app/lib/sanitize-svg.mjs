/**
 * Strict allowlist sanitiser for lesson figures.
 *
 * Figures are serialized as standalone SVG images, not injected into the document.
 * Preserve XML syntax and canonical SVG attribute names; image isolation remains required.
 */
const TAGS = new Set(["svg","g","path","circle","rect","line","polygon","polyline","ellipse","text","tspan","title","desc","defs","marker","use"]);
const ATTRS = new Set([
  "viewBox","xmlns","width","height","x","y","x1","y1","x2","y2","cx","cy","r","rx","ry",
  "d","points","fill","stroke","stroke-width","stroke-linecap","stroke-linejoin","stroke-dasharray",
  "font-size","font-family","font-weight","text-anchor","transform","role","aria-label","aria-hidden",
  "opacity","fill-opacity","stroke-opacity","id","class","preserveAspectRatio",
]);

const CANONICAL_ATTRS = new Map([...ATTRS].map(name => [name.toLowerCase(), name]));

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
      const attr = CANONICAL_ATTRS.get(m[1].toLowerCase());
      const value = m[3] ?? m[4] ?? "";
      if (!attr || attr === "xmlns" || kept.some(entry => entry.startsWith(`${attr}=`))) continue;                    // onload, href, style, xlink:href…
      if (/javascript:|data:text\/html/i.test(value)) continue;
      kept.push(`${attr}="${value.replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")}"`);
    }
    if (!closing && tag === "svg") kept.unshift('xmlns="http://www.w3.org/2000/svg"');
    const selfClosing = !closing && /\/\s*>$/.test(match);
    return `<${closing ? "/" : ""}${tag}${closing ? "" : kept.length ? " " + kept.join(" ") : ""}${selfClosing ? "/" : ""}>`;
  });
  // any tag the regex could not parse (malformed) is dropped entirely
  return out.replace(/<[^>]*$/, "");
}
