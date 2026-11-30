/**
 * Dependency-free maths renderer.
 *
 * Emits MathML, which every current browser renders natively: no KaTeX payload, no
 * web font, no layout shift, and screen readers announce it as mathematics rather
 * than as a string of letters. On a 3G Nigerian connection that difference is the
 * whole feature.
 *
 * Supports the subset the Academy actually authors: superscripts, subscripts,
 * fractions, and the comparison/operation symbols we use.
 */

const SYMBOLS: Record<string, string> = {
  times: "\u00d7", div: "\u00f7", cdot: "\u00b7", pm: "\u00b1",
  neq: "\u2260", leq: "\u2264", geq: "\u2265", to: "\u2192",
  approx: "\u2248", infty: "\u221e", pi: "\u03c0",
  // the WAEC content uses these; without them the command printed as literal letters
  Delta: "\u0394", le: "\u2264", ge: "\u2265", ne: "\u2260",
  times2: "\u00d7", percent: "%", Prime: "\u2032",
  mu: "\u03bc", Sigma: "\u03a3", theta: "\u03b8", alpha: "\u03b1", beta: "\u03b2",
  cup: "\u222a", cap: "\u2229", emptyset: "\u2205", in: "\u2208", notin: "\u2209",
  angle: "\u2220", triangle: "\u25b3", equiv: "\u2261", therefore: "\u2234",
  sin: "sin", cos: "cos", tan: "tan",
};

/** Commands that consume an argument or emit structure, handled in parse(). */
const STRUCTURAL = new Set(["frac", "sqrt", "text", "mathrm", "quad", "qquad"]);

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

type Node = string;

/** Read a braced group or a single token at position i. */
function readArg(src: string, i: number): { out: string; i: number } {
  while (src[i] === " ") i++;
  if (src[i] === "{") {
    const end = matchBrace(src, i);
    return { out: parse(src.slice(i + 1, end)), i: end + 1 };
  }
  if (src[i] === "\\") {
    if (src[i + 1] === "\\") i++;
    const cmd = /^\\([a-zA-Z]+)/.exec(src.slice(i))!;
    const name = cmd[1];
    // inside a \frac argument, \text{...} and \sqrt{...} still have to work
    if (name === "text" || name === "mathrm") {
      let j = i + cmd[0].length;
      while (src[j] === " ") j++;
      if (src[j] === "{") {
        const end = matchBrace(src, j);
        return { out: `<mtext>${esc(src.slice(j + 1, end))}</mtext>`, i: end + 1 };
      }
    }
    if (name === "sqrt") {
      let j = i + cmd[0].length;
      while (src[j] === " ") j++;
      if (src[j] === "{") {
        const end = matchBrace(src, j);
        return { out: `<msqrt><mrow>${parse(src.slice(j + 1, end))}</mrow></msqrt>`, i: end + 1 };
      }
    }
    return { out: `<mo>${esc(SYMBOLS[name] ?? name)}</mo>`, i: i + cmd[0].length };
  }
  const ch = src[i] ?? "";
  return { out: /[0-9]/.test(ch) ? `<mn>${esc(ch)}</mn>` : `<mi>${esc(ch)}</mi>`, i: i + 1 };
}

function matchBrace(src: string, start: number): number {
  let depth = 0;
  for (let i = start; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (depth === 0) return i; }
  }
  return src.length;
}

function parse(src: string): string {
  const parts: string[] = [];
  let i = 0;

  while (i < src.length) {
    const ch = src[i];

    if (ch === " ") { i++; continue; }

    if (ch === "\\") {
      // Authored content sometimes arrives with a doubled backslash (a JS escaping
      // artefact). Collapse it, otherwise the command prints as literal "\\text".
      while (src[i] === "\\" && src[i + 1] === "\\") i++;   // collapse any number of doubled backslashes
      const m = /^\\([a-zA-Z]+)/.exec(src.slice(i));
      if (m) {
        const name = m[1];
        i += m[0].length;
        if (name === "frac") {
          const a = readArg(src, i); i = a.i;
          const b = readArg(src, i); i = b.i;
          parts.push(`<mfrac><mrow>${a.out}</mrow><mrow>${b.out}</mrow></mfrac>`);
          continue;
        }
        if (name === "sqrt") {
          const a = readArg(src, i); i = a.i;
          parts.push(`<msqrt><mrow>${a.out}</mrow></msqrt>`);
          continue;
        }
        if (name === "text" || name === "mathrm") {
          while (src[i] === " ") i++;
          if (src[i] === "{") {
            const end = matchBrace(src, i);
            parts.push(`<mtext>${esc(src.slice(i + 1, end))}</mtext>`);
            i = end + 1;
          }
          continue;
        }
        if (name === "quad" || name === "qquad") {
          parts.push(`<mspace width="${name === "quad" ? "1em" : "2em"}"></mspace>`);
          continue;
        }
        if (name === "%") { parts.push(`<mo>%</mo>`); continue; }
        parts.push(`<mo>${esc(SYMBOLS[name] ?? name)}</mo>`);
        continue;
      }
      i++;
      continue;
    }

    // superscript / subscript attaches to what came before
    if (ch === "^" || ch === "_") {
      i++;
      const arg = readArg(src, i); i = arg.i;
      const base = parts.pop() ?? "<mrow></mrow>";
      parts.push(
        ch === "^"
          ? `<msup>${base}<mrow>${arg.out}</mrow></msup>`
          : `<msub>${base}<mrow>${arg.out}</mrow></msub>`,
      );
      continue;
    }

    if (ch === "{") {
      const end = matchBrace(src, i);
      parts.push(`<mrow>${parse(src.slice(i + 1, end))}</mrow>`);
      i = end + 1;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      const num = /^[0-9.]+/.exec(src.slice(i))![0];
      parts.push(`<mn>${esc(num)}</mn>`);
      i += num.length;
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      parts.push(`<mi>${esc(ch)}</mi>`);
      i++;
      continue;
    }

    if ("+-=<>()|,/:".includes(ch)) {
      parts.push(`<mo>${esc(ch === "-" ? "\u2212" : ch)}</mo>`);
      i++;
      continue;
    }

    parts.push(`<mo>${esc(ch)}</mo>`);
    i++;
  }

  return parts.join("");
}

export function toMathML(tex: string): string {
  return parse(tex);
}

/**
 * Inline maths inside prose: $a^m \times a^n$. Everything else is escaped text.
 */
/** Render the supported inline emphasis subset, never authored HTML. */
function renderText(text: string): string {
  return text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).map((part) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return "<strong>" + esc(part.slice(2, -2)) + "</strong>";
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return "<em>" + esc(part.slice(1, -1)) + "</em>";
    }
    return esc(part);
  }).join("");
}

function renderInline(text: string): string {
  return text.split(/(\$[^$\n]+\$)/g).map((part) => {
    if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
      return '<math display="inline"><mrow>' + toMathML(part.slice(1, -1)) + '</mrow></math>';
    }
    return renderText(part);
  }).join("");
}

export function InlineProse({ text, className }: { text: string; className?: string }) {
  return <span className={className} dangerouslySetInnerHTML={{ __html: renderInline(text) }} />;
}

export function Prose({ text, className }: { text: string; className?: string }) {
  return <p className={className} dangerouslySetInnerHTML={{ __html: renderInline(text) }} />;
}

export function MathBlock({ tex, label }: { tex: string; label?: string }) {
  return (
    <div className="math-block">
      <span className="math-render" role="math" aria-label={label ?? tex}
        dangerouslySetInnerHTML={{ __html: `<math display="block"><mrow>${toMathML(tex)}</mrow></math>` }} />
      {label ? <span className="math-label">{label}</span> : null}
    </div>
  );
}

export function MathInline({ tex }: { tex: string }) {
  return <span className="math-inline" role="math" aria-label={tex}
    dangerouslySetInnerHTML={{ __html: `<math display="inline"><mrow>${toMathML(tex)}</mrow></math>` }} />;
}
