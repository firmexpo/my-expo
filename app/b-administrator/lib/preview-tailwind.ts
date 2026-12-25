import { createHash } from "crypto";
import { compile } from "@tailwindcss/node";

type PlainObject = Record<string, unknown>;

const MAX_HTML_LENGTH = 6_000_000;
const MAX_CANDIDATES = 5_000;
const MAX_CACHE_ENTRIES = 24;

const TAILWIND_BROWSER_RUNTIME =
  /<script\b[^>]*\bsrc\s*=\s*["'][^"']*cdn\.tailwindcss\.com[^"']*["']/i;

const THEME_NAMESPACES: Record<string, string> = {
  colors: "color",
  fontFamily: "font",
  spacing: "spacing",
  borderRadius: "radius",
  boxShadow: "shadow",
  dropShadow: "drop-shadow",
  fontSize: "text",
  lineHeight: "leading",
  letterSpacing: "tracking",
  maxWidth: "container",
  screens: "breakpoint",
};

type Compiler = Awaited<ReturnType<typeof compile>>;

const compilerCache = new Map<string, Compiler>();
const cssCache = new Map<string, string>();

function hash(value: string): string {
  return createHash("sha1").update(value).digest("hex");
}

function remember<T>(cache: Map<string, T>, key: string, value: T) {
  cache.delete(key);
  cache.set(key, value);
  while (cache.size > MAX_CACHE_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest === undefined) break;
    cache.delete(oldest);
  }
}

class ObjectReader {
  private index: number;

  constructor(
    private readonly source: string,
    start: number
  ) {
    this.index = start;
  }

  get position(): number {
    return this.index;
  }

  skipSpaceAndComments() {
    while (this.index < this.source.length) {
      const char = this.source[this.index];
      if (/\s/.test(char)) {
        this.index += 1;
        continue;
      }
      if (char === "/" && this.source[this.index + 1] === "/") {
        this.index += 2;
        while (
          this.index < this.source.length &&
          this.source[this.index] !== "\n"
        ) {
          this.index += 1;
        }
        continue;
      }
      if (char === "/" && this.source[this.index + 1] === "*") {
        this.index += 2;
        while (
          this.index < this.source.length &&
          !(this.source[this.index] === "*" && this.source[this.index + 1] === "/")
        ) {
          this.index += 1;
        }
        this.index += 2;
        continue;
      }
      break;
    }
  }

  parseValue(): unknown {
    this.skipSpaceAndComments();
    const char = this.source[this.index];

    if (char === "{") return this.parseObject();
    if (char === "[") return this.parseArray();
    if (char === '"' || char === "'" || char === "`") return this.parseString();

    return this.parseBareValue();
  }

  parseObject(): PlainObject {
    const result: PlainObject = {};
    this.index += 1;

    while (this.index < this.source.length) {
      this.skipSpaceAndComments();
      if (this.source[this.index] === "}") {
        this.index += 1;
        return result;
      }
      if (this.source[this.index] === ",") {
        this.index += 1;
        continue;
      }

      const key = this.parseKey();
      if (key === null) {
        this.index += 1;
        continue;
      }

      this.skipSpaceAndComments();
      if (this.source[this.index] !== ":") {
        this.skipToDelimiter();
        continue;
      }
      this.index += 1;

      const value = this.parseValue();
      result[key] = value;
      this.skipSpaceAndComments();
      if (this.source[this.index] === ",") this.index += 1;
    }

    return result;
  }

  private parseKey(): string | null {
    this.skipSpaceAndComments();
    const char = this.source[this.index];
    if (char === '"' || char === "'" || char === "`") {
      const value = this.parseString();
      return typeof value === "string" ? value : null;
    }

    const match = this.source
      .slice(this.index)
      .match(/^[$A-Za-z_][\w$-]*|^\d+(?:\.\d+)?/);
    if (!match) return null;

    this.index += match[0].length;
    return match[0];
  }

  private parseString(): string {
    const quote = this.source[this.index];
    this.index += 1;
    let value = "";

    while (this.index < this.source.length) {
      const char = this.source[this.index];
      if (char === "\\") {
        value += this.source[this.index + 1] ?? "";
        this.index += 2;
        continue;
      }
      if (char === quote) {
        this.index += 1;
        return value;
      }
      value += char;
      this.index += 1;
    }

    return value;
  }

  private parseArray(): unknown[] {
    const result: unknown[] = [];
    this.index += 1;

    while (this.index < this.source.length) {
      this.skipSpaceAndComments();
      if (this.source[this.index] === "]") {
        this.index += 1;
        return result;
      }
      if (this.source[this.index] === ",") {
        this.index += 1;
        continue;
      }

      result.push(this.parseValue());
      this.skipSpaceAndComments();
      if (this.source[this.index] === ",") this.index += 1;
    }

    return result;
  }

  private skipToDelimiter() {
    while (this.index < this.source.length) {
      const char = this.source[this.index];
      if (char === "," || char === "}" || char === "]") return;
      if (char === '"' || char === "'" || char === "`") {
        this.parseString();
        continue;
      }
      this.index += 1;
    }
  }

  private parseBareValue(): unknown {
    const start = this.index;
    let depth = 0;

    while (this.index < this.source.length) {
      const char = this.source[this.index];
      if (depth === 0 && (char === "," || char === "}" || char === "]")) break;
      if (char === "(") depth += 1;
      if (char === ")") depth = Math.max(0, depth - 1);
      if (char === '"' || char === "'" || char === "`") {
        this.parseString();
        continue;
      }
      this.index += 1;
    }

    const raw = this.source.slice(start, this.index).trim();
    if (raw === "true") return true;
    if (raw === "false") return false;
    if (raw === "null") return null;
    if (raw !== "" && !Number.isNaN(Number(raw))) return Number(raw);
    return raw;
  }
}

function parseTailwindConfig(html: string): PlainObject | null {
  const match = /tailwind\.config\s*=\s*\{/.exec(html);
  if (!match) return null;

  try {
    const reader = new ObjectReader(html, match.index + match[0].length - 1);
    const value = reader.parseValue();
    return value && typeof value === "object" && !Array.isArray(value)
      ? (value as PlainObject)
      : null;
  } catch {
    return null;
  }
}

function isPlainObject(value: unknown): value is PlainObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function formatFontFamily(value: unknown): string | null {
  const items = Array.isArray(value) ? value : [value];
  const families: string[] = [];

  for (const item of items) {
    if (typeof item !== "string") continue;
    const family = item.trim();
    if (!family) continue;
    const alreadyQuoted =
      /^["']/.test(family) ||
      family.startsWith("var(") ||
      /^(?:sans-serif|serif|monospace|cursive|fantasy|system-ui|ui-|emoji|math|fangsong)/i.test(
        family
      );
    families.push(
      !alreadyQuoted && /\s/.test(family) ? `"${family.replace(/"/g, '\\"')}"` : family
    );
  }

  return families.length ? families.join(", ") : null;
}

function formatColorValue(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  return null;
}

function sanitizeThemeKey(key: string): string {
  return key
    .trim()
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function addThemeDeclarations(
  declarations: Map<string, string>,
  namespace: string,
  key: string,
  value: unknown
) {
  if (namespace === "color" && isPlainObject(value)) {
    for (const [childKey, childValue] of Object.entries(value)) {
      if (childKey === "DEFAULT") {
        addThemeDeclarations(declarations, namespace, key, childValue);
      } else {
        addThemeDeclarations(
          declarations,
          namespace,
          `${key}-${childKey}`,
          childValue
        );
      }
    }
    return;
  }

  const safeKey = sanitizeThemeKey(key);
  if (!safeKey) return;

  if (namespace === "font") {
    const family = formatFontFamily(value);
    if (family) declarations.set(`--font-${safeKey}`, family);
    return;
  }

  if (namespace === "color") {
    const color = formatColorValue(value);
    if (color) declarations.set(`--color-${safeKey}`, color);
    return;
  }

  if (Array.isArray(value)) {
    const first = value[0];
    if (typeof first === "string" && first.trim()) {
      declarations.set(`--${namespace}-${safeKey}`, first.trim());
    }
    return;
  }

  if (typeof value === "string" && value.trim()) {
    declarations.set(`--${namespace}-${safeKey}`, value.trim());
  } else if (typeof value === "number") {
    declarations.set(`--${namespace}-${safeKey}`, String(value));
  }
}

function buildThemeCss(config: PlainObject | null): string {
  if (!config) return "";

  const theme = isPlainObject(config.theme) ? config.theme : null;
  if (!theme) return "";

  const extend = isPlainObject(theme.extend) ? theme.extend : {};
  const base = Object.fromEntries(
    Object.entries(theme).filter(([key]) => key !== "extend")
  ) as PlainObject;
  const declarations = new Map<string, string>();

  for (const source of [base, extend]) {
    for (const [configNamespace, cssNamespace] of Object.entries(
      THEME_NAMESPACES
    )) {
      const group = source[configNamespace];
      if (!isPlainObject(group)) continue;

      for (const [key, value] of Object.entries(group)) {
        addThemeDeclarations(declarations, cssNamespace, key, value);
      }
    }
  }

  if (!declarations.size) return "";

  const lines = [...declarations.entries()].map(
    ([property, value]) => `  ${property}: ${value};`
  );
  return `@theme {\n${lines.join("\n")}\n}`;
}

function extractCandidates(html: string): string[] {
  const tokens = new Set<string>();

  for (const match of html.matchAll(
    /\bclass(?:Name)?\s*=\s*["']([^"']*)["']/gi
  )) {
    for (const token of match[1].split(/\s+/)) {
      if (token && token.length <= 240) tokens.add(token);
    }
  }

  for (const match of html.matchAll(
    /classList\.(?:add|remove|toggle)\(([^)]*)\)/g
  )) {
    for (const quoted of match[1].matchAll(/["']([^"']+)["']/g)) {
      for (const token of quoted[1].split(/\s+/)) {
        if (token && token.length <= 240) tokens.add(token);
      }
    }
  }

  return [...tokens].sort().slice(0, MAX_CANDIDATES);
}

export async function compileTailwindForPreview(html: string): Promise<string> {
  if (!html.trim() || html.length > MAX_HTML_LENGTH) return "";
  if (!TAILWIND_BROWSER_RUNTIME.test(html)) return "";

  const config = parseTailwindConfig(html);
  const themeCss = buildThemeCss(config);
  const cssInput = `@import "tailwindcss";\n${themeCss}`;
  const candidates = extractCandidates(html);
  if (!candidates.length) return "";

  const cacheKey = hash(`${cssInput}\0${candidates.join("\0")}`);
  const cached = cssCache.get(cacheKey);
  if (cached !== undefined) return cached;

  const compilerKey = hash(cssInput);
  let compiler = compilerCache.get(compilerKey);
  if (!compiler) {
    compiler = await compile(cssInput, {
      base: process.cwd(),
      onDependency: () => {},
    });
    remember(compilerCache, compilerKey, compiler);
  }

  const css = compiler.build(candidates);
  remember(cssCache, cacheKey, css);
  return css;
}
