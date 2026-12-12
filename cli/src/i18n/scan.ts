import ts from "typescript";
import { readFile, readdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, extname } from "node:path";

/**
 * FS/AST source scanner for `shipeasy i18n scan` / `validate`. Walks `.tsx`/`.jsx`
 * files and surfaces translatable JSX text, string props, and existing `t("…")`
 * calls. CLI-strict — the whole fs/AST surface lives in the CLI (MCP never
 * touches the filesystem). Was previously imported from @shipeasy/mcp; vendored
 * here so the CLI owns it and has no MCP dependency.
 */

const TRANSLATABLE_EXTENSIONS = new Set([".tsx", ".jsx"]);

/**
 * Extensions walked in keys-only mode (`i18n validate`). `t()` calls live in
 * plain `.ts`/`.js` modules too (loaders, route meta, toasts) — only the
 * JSX-literal detections are limited to `.tsx`/`.jsx`.
 */
const KEY_REF_EXTENSIONS = new Set([".tsx", ".jsx", ".ts", ".js", ".mts", ".cts", ".mjs", ".cjs"]);

const TRANSLATABLE_ATTR_NAMES = new Set([
  "label",
  "title",
  "placeholder",
  "description",
  "alt",
  "aria-label",
  "caption",
  "heading",
  "tooltip",
  "helpertext",
  "errormessage",
]);

// ── helpers ──────────────────────────────────────────────────────────────────

function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60);
}

function isTranslatableText(text: string): boolean {
  const t = text.trim();
  if (t.length < 3) return false;
  if (!/[a-zA-Z]/.test(t)) return false;
  if (/^https?:\/\//.test(t)) return false;
  if (/^[\d\s.,/$%@#!^&*()\[\]{};:]+$/.test(t)) return false;
  if (/^[a-z][a-z0-9-]*$/.test(t) && t.length <= 5) return false;
  return true;
}

async function walkFiles(
  dir: string,
  exts: Set<string>,
  files: string[] = [],
): Promise<string[]> {
  if (!existsSync(dir)) return files;
  const s = await stat(dir);
  if (s.isFile()) {
    if (exts.has(extname(dir)) && !dir.endsWith(".d.ts")) files.push(dir);
    return files;
  }
  const entries = await readdir(dir);
  for (const entry of entries) {
    if (entry === "node_modules" || entry === ".next" || entry === "dist") continue;
    await walkFiles(join(dir, entry), exts, files);
  }
  return files;
}

function scriptKindFor(filePath: string): ts.ScriptKind {
  const ext = extname(filePath);
  if (ext === ".tsx") return ts.ScriptKind.TSX;
  if (ext === ".jsx") return ts.ScriptKind.JSX;
  if (ext === ".ts" || ext === ".mts" || ext === ".cts") return ts.ScriptKind.TS;
  return ts.ScriptKind.JS;
}

/** A string literal or a template literal with no `${…}` — a static string. */
function staticString(node: ts.Node | undefined): string | undefined {
  if (!node) return undefined;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  return undefined;
}

/**
 * The translate call forms the SDK documents: a bare `t(…)` (the hook / a
 * destructured `t`) and a member `<obj>.t(…)` (`i18n.t`, `shipeasy.i18n.t`).
 */
function isTranslateCallee(expr: ts.Expression): boolean {
  if (ts.isIdentifier(expr)) return expr.text === "t";
  if (ts.isPropertyAccessExpression(expr)) return expr.name.text === "t";
  return false;
}

function posToLine(source: string, pos: number): number {
  let line = 1;
  for (let i = 0; i < pos && i < source.length; i++) {
    if (source[i] === "\n") line++;
  }
  return line;
}

// ── types ─────────────────────────────────────────────────────────────────────

export interface ScanCandidate {
  file: string;
  line: number;
  text: string;
  suggested_key?: string;
  variables?: string[];
  kind: "jsx_text" | "jsx_mixed" | "string_prop" | "t_call";
  /** `t_call` only: the static fallback (2nd argument), when one is given. */
  fallback?: string;
  /**
   * `t_call` only: the fallback is a template literal with `${…}` — the value
   * is baked into the source string, so a translation can never carry it.
   * Use a `{{var}}` placeholder plus the vars argument instead.
   */
  interpolated_fallback?: boolean;
}

// ── AST scan ──────────────────────────────────────────────────────────────────

function scanSource(
  source: string,
  filePath: string,
  opts: { keysOnly?: boolean } = {},
): ScanCandidate[] {
  const scriptKind = scriptKindFor(filePath);
  const sourceFile = ts.createSourceFile(
    filePath,
    source,
    ts.ScriptTarget.Latest,
    /* setParentNodes */ true,
    scriptKind,
  );

  const results: ScanCandidate[] = [];
  const seenPos = new Set<number>();

  function eligibleExpressionName(expr: ts.Expression): string | null {
    if (ts.isIdentifier(expr)) return expr.text;
    if (ts.isPropertyAccessExpression(expr) && ts.isIdentifier(expr.name)) return expr.name.text;
    return null;
  }

  function processJsxChildren(children: readonly ts.JsxChild[]): void {
    let runStart = -1;
    const flushRun = (end: number) => {
      if (runStart < 0 || end <= runStart) {
        runStart = -1;
        return;
      }
      const run = children.slice(runStart, end);
      const startPos = run[0].pos;
      if (seenPos.has(startPos)) {
        runStart = -1;
        return;
      }
      let template = "";
      const vars: string[] = [];
      for (const c of run) {
        if (ts.isJsxText(c)) template += source.slice(c.pos, c.end);
        else if (ts.isJsxExpression(c) && c.expression) {
          const name = eligibleExpressionName(c.expression);
          if (!name) {
            runStart = -1;
            return;
          }
          template += `{{${name}}}`;
          if (!vars.includes(name)) vars.push(name);
        }
      }
      const trimmed = template.trim();
      const textOnly = trimmed.replace(/\{\{[^}]+\}\}/g, "").trim();
      if (textOnly.length < 1) {
        runStart = -1;
        return;
      }
      if (!isTranslatableText(textOnly || trimmed)) {
        runStart = -1;
        return;
      }
      seenPos.add(startPos);
      const k = slugify(textOnly || trimmed);
      if (k) {
        results.push({
          file: filePath,
          line: posToLine(source, startPos),
          text: trimmed,
          suggested_key: k,
          variables: vars,
          kind: vars.length > 0 ? "jsx_mixed" : "jsx_text",
        });
      }
      runStart = -1;
    };

    for (let i = 0; i < children.length; i++) {
      const c = children[i];
      const eligible =
        ts.isJsxText(c) ||
        (ts.isJsxExpression(c) && !!c.expression && eligibleExpressionName(c.expression) !== null);
      if (eligible) {
        if (runStart < 0) runStart = i;
      } else {
        flushRun(i);
      }
    }
    flushRun(children.length);
  }

  function visit(node: ts.Node): void {
    // ── JSX children runs (plain text + {var} expressions) ───────────────
    if (!opts.keysOnly && (ts.isJsxElement(node) || ts.isJsxFragment(node))) {
      processJsxChildren(node.children);
    }

    // ── JsxAttribute with StringLiteral value ────────────────────────────
    if (!opts.keysOnly && ts.isJsxAttribute(node)) {
      const attrName = node.name.getText(sourceFile).toLowerCase();
      if (TRANSLATABLE_ATTR_NAMES.has(attrName)) {
        const init = node.initializer;
        if (init && ts.isStringLiteral(init)) {
          const value = init.text;
          const start = init.getStart(sourceFile);
          if (isTranslatableText(value) && !seenPos.has(start)) {
            seenPos.add(start);
            results.push({
              file: filePath,
              line: posToLine(source, start),
              text: value,
              suggested_key: slugify(value),
              kind: "string_prop",
            });
          }
        }
      }
    }

    // ── t("key"[, fallback[, vars]]) / i18n.t(…) calls ───────────────────
    if (
      ts.isCallExpression(node) &&
      isTranslateCallee(node.expression) &&
      node.arguments.length >= 1 &&
      node.arguments.length <= 3
    ) {
      const key = staticString(node.arguments[0]);
      if (key) {
        const pos = node.getStart(sourceFile);
        if (!seenPos.has(pos)) {
          seenPos.add(pos);
          const fbNode = node.arguments[1];
          const fallback = staticString(fbNode);
          const candidate: ScanCandidate = {
            file: filePath,
            line: posToLine(source, pos),
            text: key,
            suggested_key: key,
            kind: "t_call",
          };
          if (fallback !== undefined) candidate.fallback = fallback;
          if (fbNode && ts.isTemplateExpression(fbNode)) candidate.interpolated_fallback = true;
          results.push(candidate);
        }
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return results;
}

// ── public API ────────────────────────────────────────────────────────────────

export async function scanFiles(
  paths: string[],
  opts: { keysOnly?: boolean } = {},
): Promise<ScanCandidate[]> {
  const exts = opts.keysOnly ? KEY_REF_EXTENSIONS : TRANSLATABLE_EXTENSIONS;
  const allFiles: string[] = [];
  for (const p of paths) await walkFiles(p, exts, allFiles);

  const results: ScanCandidate[] = [];

  for (const file of allFiles) {
    const src = await readFile(file, "utf8").catch(() => "");
    if (!src) continue;
    results.push(...scanSource(src, file, opts));
  }

  return results;
}
