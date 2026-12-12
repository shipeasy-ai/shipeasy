import { Command } from "commander";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, join, relative } from "node:path";
import { getApiClient, ApiError, printApiError } from "../api/client";
import { printJson, printTable } from "../util/output";
import { getI18nClientKey, saveI18nClientKey } from "../util/project-config";
import { API_BASE_URL } from "../auth/storage";
import { withExamples } from "../util/examples";
import { scanFiles, type ScanCandidate } from "../i18n/scan";

// ── env helpers ───────────────────────────────────────────────────────────────

const ENV_FILES = [".env.local", ".env.development.local", ".env", ".env.development"];
const CLIENT_KEY_VARS = [
  "NEXT_PUBLIC_SHIPEASY_CLIENT_KEY",
  "VITE_SHIPEASY_CLIENT_KEY",
  "PUBLIC_SHIPEASY_CLIENT_KEY",
  "SHIPEASY_CLIENT_KEY",
];

function readClientKeyFromEnv(cwd: string): string | undefined {
  for (const file of ENV_FILES) {
    const path = join(cwd, file);
    if (!existsSync(path)) continue;
    const text = readFileSync(path, "utf8");
    for (const line of text.split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*"?([^"\n#]+?)"?\s*$/.exec(line);
      if (!m) continue;
      const [, name, value] = m;
      if (name && value && CLIENT_KEY_VARS.includes(name) && value.startsWith("sdk_client_")) {
        return value;
      }
    }
  }
  return undefined;
}

// The `i18n glossary set` request body: a `--file` body (if any) with the
// single `--term` from the flags appended to its terms, and `--style` /
// `--profile` overriding the file's.
export function buildGlossaryBody(
  opts: {
    profile?: string;
    term?: string;
    translation?: string;
    doNotTranslate?: boolean;
    note?: string;
    style?: string[];
  },
  fileBody: Record<string, unknown> = {},
): Record<string, unknown> {
  const body: Record<string, unknown> = { ...fileBody };
  if (opts.term) {
    const terms = Array.isArray(body.terms) ? [...(body.terms as unknown[])] : [];
    terms.push({
      term: opts.term,
      ...(opts.translation !== undefined ? { translation: opts.translation } : {}),
      ...(opts.doNotTranslate ? { doNotTranslate: true } : {}),
      ...(opts.note !== undefined ? { note: opts.note } : {}),
    });
    body.terms = terms;
  }
  if (opts.style) body.style = opts.style;
  if (opts.profile) body.profile = opts.profile;
  return body;
}

// ── framework detection ───────────────────────────────────────────────────────

type Framework = "nextjs-app" | "nextjs-pages" | "react-vite" | "unknown";

export function detectFramework(cwd: string): Framework {
  const pkgPath = join(cwd, "package.json");
  if (!existsSync(pkgPath)) return "unknown";
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  if (!deps["next"]) {
    const htmlCandidates = ["index.html", "client/index.html", "public/index.html"];
    return htmlCandidates.some((f) => existsSync(join(cwd, f))) ? "react-vite" : "unknown";
  }
  // App Router: src/app/layout.tsx or app/layout.tsx
  if (existsSync(join(cwd, "src/app/layout.tsx")) || existsSync(join(cwd, "app/layout.tsx"))) {
    return "nextjs-app";
  }
  return "nextjs-pages";
}

// ── per-framework inject ──────────────────────────────────────────────────────

export function injectNextjsApp(layoutPath: string, tag: string): void {
  let src = readFileSync(layoutPath, "utf8");
  if (src.includes("data-key=")) {
    console.log(`Loader script already present in ${layoutPath} — skipping.`);
    return;
  }
  // Insert before </head>, copying its leading whitespace as the tag's indent.
  if (!/<head[\s>]/.test(src) || !/<\/head>/.test(src)) {
    console.log(
      `No <head> element found in ${layoutPath}. Pass --print and paste the tag manually, or add an empty <head /> to your layout.`,
    );
    return;
  }
  src = src.replace(/([ \t]*)<\/head>/, (_, indent) => `${indent}  ${tag}\n${indent}</head>`);
  writeFileSync(layoutPath, src, "utf8");
  console.log(`Injected loader script into ${layoutPath}`);
}

export function injectIndexHtml(htmlPath: string, tag: string): void {
  let src = readFileSync(htmlPath, "utf8");
  if (src.includes("data-key=")) {
    console.log(`Loader script already present in ${htmlPath} — skipping.`);
    return;
  }
  src = src.replace("</head>", `  ${tag}\n  </head>`);
  writeFileSync(htmlPath, src, "utf8");
  console.log(`Injected loader script into ${htmlPath}`);
}

// ── i18n diff helpers ────────────────────────────────────────────────────────

export type I18nDiffKind = "missing" | "same_as_source" | "stale";

export interface I18nDiffItem {
  key: string;
  kind: I18nDiffKind;
  sourceValue: string;
  targetValue: string | null;
  sourceUpdatedAt: string;
  targetUpdatedAt: string | null;
}

export interface I18nDiffPage {
  from: { id: string; name: string };
  to: { id: string; name: string };
  counts: { source: number; missing: number; sameAsSource: number; stale: number };
  total: number;
  items: I18nDiffItem[];
}

/** The kinds the --missing / --same-as-source / --stale flags select; none set = all three. */
export function diffKindsFromFlags(opts: {
  missing?: boolean;
  sameAsSource?: boolean;
  stale?: boolean;
}): I18nDiffKind[] {
  const kinds: I18nDiffKind[] = [];
  if (opts.missing) kinds.push("missing");
  if (opts.sameAsSource) kinds.push("same_as_source");
  if (opts.stale) kinds.push("stale");
  return kinds.length > 0 ? kinds : ["missing", "same_as_source", "stale"];
}

const DIFF_PAGE = 1000;

/**
 * Walk every page of `GET /api/admin/i18n/diff`. One selected kind is filtered
 * server-side; two or three are fetched unfiltered and narrowed here, since the
 * endpoint takes a single `kind`.
 */
export async function fetchI18nDiff(
  get: (path: string) => Promise<I18nDiffPage>,
  from: string,
  to: string,
  kinds: I18nDiffKind[],
): Promise<I18nDiffPage> {
  const items: I18nDiffItem[] = [];
  let first: I18nDiffPage | undefined;
  for (let offset = 0; ; offset += DIFF_PAGE) {
    const qs = new URLSearchParams({ from, to, limit: String(DIFF_PAGE), offset: String(offset) });
    if (kinds.length === 1) qs.set("kind", kinds[0]!);
    const page = await get(`/api/admin/i18n/diff?${qs.toString()}`);
    first ??= page;
    items.push(...page.items);
    if (page.items.length < DIFF_PAGE || offset + DIFF_PAGE >= page.total) break;
  }
  const selected = items.filter((i) => kinds.includes(i.kind));
  return { ...first!, total: selected.length, items: selected };
}

function truncate(s: string, max = 60): string {
  const flat = s.replace(/\s+/g, " ");
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

// ── command ───────────────────────────────────────────────────────────────────

interface CreatedKey {
  id: string;
  type: string;
  key: string;
  expires_at: string | null;
}

export interface KeyRef {
  key: string;
  /** First static fallback seen for the key, if any call passes one. */
  fallback?: string;
  /** Every `file:line` the key is referenced at. */
  locations: string[];
}

/** Fold `t_call` scan candidates into one entry per key (for `i18n validate`). */
export function collectKeyRefs(candidates: ScanCandidate[]): Map<string, KeyRef> {
  const refs = new Map<string, KeyRef>();
  for (const c of candidates) {
    if (c.kind !== "t_call" || !c.suggested_key) continue;
    let ref = refs.get(c.suggested_key);
    if (!ref) {
      ref = { key: c.suggested_key, locations: [] };
      refs.set(c.suggested_key, ref);
    }
    ref.locations.push(`${relative(process.cwd(), c.file) || c.file}:${c.line}`);
    if (ref.fallback === undefined && c.fallback !== undefined) ref.fallback = c.fallback;
  }
  return refs;
}

export function i18nCommand(parent: Command): Command {
  const i18n = parent
    .command("i18n")
    .description(
      "String Manager (i18n): extract UI copy into managed keys, push/publish translations to the CDN, and keep code in sync.",
    );
  i18n.addHelpText(
    "after",
    "\nString Manager (i18n) — the localization surface. Turns hard-coded UI copy into\n" +
      "managed translation keys served to the SDK, and keeps your source and the\n" +
      "server in sync.\n\n" +
      "**Authoring flow.**\n" +
      "- `scan` — find translatable strings in your source.\n" +
      "- `codemod` / `extract` / `migrate` — rewrite literals to `t('key')` calls and register the keys (extract/migrate run scan → codemod → push → publish in one shot).\n" +
      "- `push <file>` — insert new keys (insert-only; add `--force` to overwrite existing values).\n" +
      "- `update <key> <value>` — overwrite a single key's value.\n" +
      "- `diff --from <profile> --to <profile>` — list keys a translation is missing, left untranslated, or let go stale.\n" +
      "- `publish` — publish a profile to the CDN (rebuilds the KV manifest, purges cache).\n" +
      "- `validate` — check every `t('key')` / `i18n.t('key', 'fallback')` in code still exists on the server (`--push` adds the missing ones).\n\n" +
      "**Profiles & loader.**\n" +
      "- `profiles list/create` — manage locale profiles (e.g. `default`, `en:prod`).\n" +
      "- `install-loader` — inject the SDK i18n loader script into your project.\n\n" +
      "Unlike the API-backed groups, these commands run locally over your filesystem\n" +
      "and AST — they read and rewrite source files.\n",
  );

  const installLoader = i18n
    .command("install-loader")
    .description("Inject the ShipEasy i18n loader script into your project")
    .option("--data-key <key>", "Client SDK key (created automatically if omitted)")
    .option("--profile <profile>", "Locale profile name", "default")
    .option("--path <file>", "Override target file path (auto-detected by default)")
    .option("--project <id>", "Project ID override")
    .option("--print", "Print the script tag only, do not write files")
    .action(
      async (opts: {
        dataKey?: string;
        profile: string;
        path?: string;
        project?: string;
        print?: boolean;
      }) => {
        try {
          const client = getApiClient(opts.project, { requireBinding: true });

          // Resolve the client SDK key — preference order:
          //   1. --data-key flag
          //   2. .shipeasy file (cached from a prior run)
          //   3. NEXT_PUBLIC_SHIPEASY_CLIENT_KEY / VITE_SHIPEASY_CLIENT_KEY /
          //      PUBLIC_SHIPEASY_CLIENT_KEY in the project's .env / .env.local
          //   4. Create a new one (last resort — wastes a key on every run)
          const cwd = process.cwd();
          let dataKey = opts.dataKey ?? getI18nClientKey(cwd);
          if (!dataKey) dataKey = readClientKeyFromEnv(cwd);
          if (!dataKey) {
            const created = await client.request<CreatedKey>("POST", "/api/admin/keys", {
              type: "client",
            });
            dataKey = created.key;
            saveI18nClientKey(cwd, dataKey);
            console.log(`Created client SDK key and saved to .shipeasy`);
          } else if (!opts.dataKey) {
            console.log(`Reusing existing client SDK key (from .env / .shipeasy).`);
          }

          const loaderUrl = `${API_BASE_URL}/sdk/i18n/loader.js`;
          const scriptTag = `<script src="${loaderUrl}" data-key="${dataKey}" data-profile="${opts.profile}" defer></script>`;

          if (opts.print) {
            console.log(scriptTag);
            return;
          }

          const framework = detectFramework(cwd);

          if (opts.path) {
            const target = resolve(opts.path);
            if (!existsSync(target)) {
              console.error(`File not found: ${target}`);
              process.exit(1);
            }
            if (target.endsWith(".html")) {
              injectIndexHtml(target, scriptTag);
            } else {
              injectNextjsApp(target, scriptTag);
            }
            return;
          }

          switch (framework) {
            case "nextjs-app": {
              const candidates = [join(cwd, "src/app/layout.tsx"), join(cwd, "app/layout.tsx")];
              const layoutPath = candidates.find(existsSync);
              if (!layoutPath) {
                console.error("Could not find layout.tsx. Pass --path to specify the file.");
                process.exit(1);
              }
              injectNextjsApp(layoutPath, scriptTag);
              break;
            }
            case "nextjs-pages": {
              const candidates = [
                join(cwd, "src/pages/_document.tsx"),
                join(cwd, "pages/_document.tsx"),
                join(cwd, "src/pages/_document.js"),
                join(cwd, "pages/_document.js"),
              ];
              const docPath = candidates.find(existsSync);
              if (docPath) {
                injectNextjsApp(docPath, scriptTag);
              } else {
                console.log(
                  `No _document file found. Add this tag inside <Head> in pages/_document.tsx:\n\n  ${scriptTag}`,
                );
              }
              break;
            }
            case "react-vite": {
              const htmlCandidates = [
                join(cwd, "index.html"),
                join(cwd, "client/index.html"),
                join(cwd, "public/index.html"),
              ];
              const htmlPath = htmlCandidates.find(existsSync);
              if (!htmlPath) {
                console.error("index.html not found. Pass --path to specify the file.");
                process.exit(1);
              }
              injectIndexHtml(htmlPath, scriptTag);
              break;
            }
            default:
              console.log(
                `Framework not auto-detected. Add this tag inside <head> of your entry HTML:\n\n  ${scriptTag}`,
              );
          }
        } catch (e) {
          printApiError(e);
          process.exit(1);
        }
      },
    );

  withExamples(installLoader, [
    { note: "Auto-detect the layout and inject", run: "shipeasy i18n install-loader --profile en:prod" },
    { note: "Print the tag only, do not write", run: "shipeasy i18n install-loader --print" },
    { note: "Target a specific file", run: "shipeasy i18n install-loader --path ./src/app/layout.tsx" },
  ]);

  // ── i18n scan ──────────────────────────────────────────────────────────────
  const scan = i18n
    .command("scan [paths...]")
    .description(
      "Find translatable strings in source files. Reports both already-wrapped " +
        "t('key') calls and unwrapped JSX text / string props that look translatable.",
    )
    .option("--keys-only", "Only report existing t('key') call sites — skip discovery")
    .option("--json", "Output as JSON")
    .action(async (paths: string[], opts: { keysOnly?: boolean; json?: boolean }) => {
      try {
        const targets = paths.length > 0 ? paths.map((p) => resolve(p)) : [process.cwd()];
        const candidates = await scanFiles(targets, { keysOnly: opts.keysOnly });
        if (opts.json) return printJson(candidates);
        if (candidates.length === 0) {
          console.log("No candidates found.");
          return;
        }
        printTable(
          ["Kind", "Key", "Text", "Vars", "File:Line"],
          candidates
            .slice(0, 200)
            .map((c) => [
              c.kind,
              c.suggested_key ?? "—",
              c.text.length > 60 ? c.text.slice(0, 57) + "…" : c.text,
              (c.variables ?? []).join(",") || "—",
              `${c.file.replace(process.cwd() + "/", "")}:${c.line}`,
            ]),
        );
        if (candidates.length > 200) {
          console.log(`\nShowing first 200 of ${candidates.length}. Use --json for the full list.`);
        }
      } catch (e) {
        printApiError(e);
        process.exit(1);
      }
    });

  withExamples(scan, [
    { note: "Discover translatable strings under src/", run: "shipeasy i18n scan ./src" },
    { note: "Only report existing t('key') calls", run: "shipeasy i18n scan ./src --keys-only" },
  ]);

  // ── i18n push ──────────────────────────────────────────────────────────────
  const push = i18n
    .command("push <file>")
    .description(
      "Add NEW keys from a JSON file to the i18n profile. The file is a flat " +
        '{ "<key>": "<value>" } map. This only ADDS keys that do not already exist — ' +
        "existing keys are never overwritten. To change a value, update one key at a " +
        "time with `shipeasy i18n update <key> <value>`, or re-push the file with " +
        "`--force` to overwrite every colliding key at once.",
    )
    .requiredOption("--profile <name>", "Profile name (e.g. 'default')")
    .option(
      "--force",
      "Overwrite keys that already exist with the values in the file, instead of skipping them",
    )
    .option(
      "--needs-review",
      "Flag every key this push writes as needing review (machine translations), so a reviewer can find them in the dashboard",
    )
    .option("--json", "Output as JSON")
    .option("--project <id>", "Project ID override")
    .action(
      async (
        file: string,
        opts: {
          profile: string;
          force?: boolean;
          needsReview?: boolean;
          json?: boolean;
          project?: string;
        },
      ) => {
        try {
          const filePath = resolve(file);
          if (!existsSync(filePath)) {
            console.error(`File not found: ${filePath}`);
            process.exit(1);
          }
          let parsed: Record<string, string>;
          try {
            parsed = JSON.parse(readFileSync(filePath, "utf8")) as Record<string, string>;
          } catch (err) {
            console.error(`Failed to parse ${filePath}: ${String(err)}`);
            process.exit(1);
          }
          const keys = Object.entries(parsed).map(([key, value]) => ({ key, value }));
          if (keys.length === 0) {
            console.error(`No keys found in ${filePath}.`);
            process.exit(1);
          }

          const client = getApiClient(opts.project, { requireBinding: true });
          const profiles = await client.request<Array<{ id: string; name: string }>>(
            "GET",
            "/api/admin/i18n/profiles",
          );
          const profile = profiles.find((p) => p.name === opts.profile);
          if (!profile) {
            console.error(
              `Profile '${opts.profile}' not found. Existing: ${
                profiles.map((p) => p.name).join(", ") || "(none)"
              }`,
            );
            process.exit(1);
          }

          // Batch the upload — large key sets (>200 keys / >50KB payload)
          // tend to 500 against admin endpoints. Send in slices of 100 and
          // aggregate results. Each batch is still a single transaction
          // server-side; if any fails the CLI reports which slice errored.
          const BATCH = 100;
          const slices: (typeof keys)[] = [];
          for (let i = 0; i < keys.length; i += BATCH) slices.push(keys.slice(i, i + BATCH));

          // The push endpoint is insert-only unless `force` is set: it returns
          // the keys it actually added (new), the ones it skipped (already
          // exist — left untouched), and, with --force, the ones it overwrote.
          const added: string[] = [];
          const skipped: string[] = [];
          const updated: string[] = [];
          const failed_keys: string[] = [];

          for (let i = 0; i < slices.length; i++) {
            const batch = slices[i]!;
            try {
              const result = await client.request<{
                added?: string[];
                skipped?: string[];
                updated?: string[];
                pushed_count?: number;
                skipped_count?: number;
                updated_count?: number;
              }>("POST", "/api/admin/i18n/keys", {
                profile_id: profile.id,
                keys: batch,
                force: opts.force ?? false,
                ...(opts.needsReview ? { needs_review: true } : {}),
              });
              if (result.added) added.push(...result.added);
              if (result.skipped) skipped.push(...result.skipped);
              if (result.updated) updated.push(...result.updated);
            } catch (err) {
              const status = err instanceof ApiError ? err.status : 0;
              const msg = err instanceof Error ? err.message : String(err);
              console.error(
                `\n  Batch ${i + 1}/${slices.length} failed (${status} ${msg}). ` +
                  `Keys ${i * BATCH + 1}–${i * BATCH + batch.length} not pushed.`,
              );
              failed_keys.push(...batch.map((k) => k.key));
              if (slices.length === 1) throw err; // single-batch — bubble up
            }
          }

          if (opts.json) return printJson({ added, skipped, updated, failed_keys });

          if (added.length > 0) {
            console.log(`Added ${added.length} new key${added.length === 1 ? "" : "s"}:`);
            for (const k of added) console.log(`  + ${k}`);
          } else if (updated.length === 0) {
            console.log("No new keys to add.");
          }
          if (updated.length > 0) {
            console.log(
              `\nOverwrote ${updated.length} existing key${updated.length === 1 ? "" : "s"} (--force):`,
            );
            for (const k of updated) console.log(`  ~ ${k}`);
          }
          if (skipped.length > 0) {
            console.log(
              `\n${skipped.length} existing key${skipped.length === 1 ? "" : "s"} left unchanged ` +
                "(push never overwrites values — use `shipeasy i18n update <key> <value>`, " +
                "or re-run with `--force` to overwrite them all):",
            );
            for (const k of skipped) console.log(`  · ${k}`);
          }
          if (failed_keys.length > 0) {
            console.error(`\n${failed_keys.length} key(s) failed to push.`);
            process.exit(1);
          }
        } catch (e) {
          printApiError(e);
          process.exit(1);
        }
      },
    );

  withExamples(push, [
    { note: "Add new keys from a flat JSON map", run: "shipeasy i18n push ./locales/en.json --profile en:prod" },
    { note: "Re-push the file over existing keys (overwrites values)", run: "shipeasy i18n push ./locales/en.json --profile en:prod --force" },
    { note: "Push machine translations flagged for review", run: "shipeasy i18n push ./ru.json --profile ru:prod --needs-review" },
  ]);

  // ── i18n diff ──────────────────────────────────────────────────────────────
  const diff = i18n
    .command("diff")
    .description(
      "List the keys a target profile is not keeping up with, compared with the " +
        "profile it is translated from: `missing` (absent from the target), " +
        "`same_as_source` (the target value equals the source value) and `stale` " +
        "(the source changed after the target value was written). Pick kinds with " +
        "--missing / --same-as-source / --stale (all three by default). --out writes " +
        "the reported keys' SOURCE values as a flat JSON map: translate it, then " +
        "`shipeasy i18n push <file> --profile <to> --force` fills exactly those keys.",
    )
    .requiredOption("--from <profile>", "Source profile name or id (e.g. 'en:prod')")
    .requiredOption("--to <profile>", "Target profile name or id (e.g. 'ru:prod')")
    .option("--missing", "Report keys missing from the target")
    .option("--same-as-source", "Report keys whose target value equals the source value")
    .option("--stale", "Report keys whose source changed after the target was written")
    .option("--out <file>", "Write the reported keys as a flat { key: sourceValue } JSON map")
    .option("--json", "Output as JSON")
    .option("--project <id>", "Project ID override")
    .action(
      async (opts: {
        from: string;
        to: string;
        missing?: boolean;
        sameAsSource?: boolean;
        stale?: boolean;
        out?: string;
        json?: boolean;
        project?: string;
      }) => {
        try {
          const kinds = diffKindsFromFlags(opts);
          const client = getApiClient(opts.project, { requireBinding: true });
          const result = await fetchI18nDiff(
            (path) => client.request<I18nDiffPage>("GET", path),
            opts.from,
            opts.to,
            kinds,
          );

          if (opts.out) {
            const map = Object.fromEntries(result.items.map((i) => [i.key, i.sourceValue]));
            writeFileSync(resolve(opts.out), JSON.stringify(map, null, 2) + "\n", "utf8");
          }
          if (opts.json) return printJson(result);

          const { counts } = result;
          console.log(
            `${result.from.name} → ${result.to.name}: ${counts.source} source keys — ` +
              `${counts.missing} missing, ${counts.sameAsSource} same as source, ${counts.stale} stale`,
          );
          if (result.items.length === 0) {
            console.log("Nothing to report.");
          } else {
            printTable(
              ["KIND", "KEY", "SOURCE", "TARGET"],
              result.items.map((i) => [
                i.kind,
                i.key,
                truncate(i.sourceValue),
                i.targetValue === null ? "—" : truncate(i.targetValue),
              ]),
            );
          }
          if (opts.out) {
            console.log(
              `\nWrote ${result.items.length} key${result.items.length === 1 ? "" : "s"} to ${opts.out}. ` +
                `Translate the values, then: shipeasy i18n push ${opts.out} --profile ${result.to.name} --force`,
            );
          }
        } catch (e) {
          printApiError(e);
          process.exit(1);
        }
      },
    );

  withExamples(diff, [
    { note: "Everything ru:prod is behind en:prod on", run: "shipeasy i18n diff --from en:prod --to ru:prod" },
    { note: "Only the keys missing from ru:prod", run: "shipeasy i18n diff --from en:prod --to ru:prod --missing" },
    {
      note: "Export untranslated keys to translate, then fill only those",
      run: "shipeasy i18n diff --from en:prod --to ru:prod --missing --same-as-source --out ru-todo.json",
    },
  ]);

  // ── i18n update ──────────────────────────────────────────────────────────────
  const update = i18n
    .command("update <key> <value>")
    .description(
      "Update the value of a single existing key. `push` only adds new keys; " +
        "use this to change a value (one key per call).",
    )
    .requiredOption("--profile <name>", "Profile name (e.g. 'en:prod')")
    .option("--description <text>", "Optional description to store with the key")
    .option("--json", "Output as JSON")
    .option("--project <id>", "Project ID override")
    .action(
      async (
        key: string,
        value: string,
        opts: { profile: string; description?: string; json?: boolean; project?: string },
      ) => {
        try {
          const client = getApiClient(opts.project, { requireBinding: true });
          const profiles = await client.request<Array<{ id: string; name: string }>>(
            "GET",
            "/api/admin/i18n/profiles",
          );
          const profile = profiles.find((p) => p.name === opts.profile);
          if (!profile) {
            console.error(
              `Profile '${opts.profile}' not found. Existing: ${
                profiles.map((p) => p.name).join(", ") || "(none)"
              }`,
            );
            process.exit(1);
          }

          // Resolve the key's id by name. `prefix=` returns the exact key (and
          // any dot-children); we filter for the exact match.
          const listed = await client.request<
            { keys: Array<{ id: string; key: string }> } | Array<{ id: string; key: string }>
          >(
            "GET",
            `/api/admin/i18n/keys?profile_id=${profile.id}&prefix=${encodeURIComponent(key)}&limit=500`,
          );
          const rows = Array.isArray(listed) ? listed : listed.keys;
          const match = rows.find((k) => k.key === key);
          if (!match) {
            console.error(
              `Key '${key}' not found in profile '${opts.profile}'. ` +
                "Add it first with `shipeasy i18n push`.",
            );
            process.exit(1);
          }

          const result = await client.request<{ id: string }>(
            "PUT",
            `/api/admin/i18n/keys/${match.id}`,
            {
              value,
              ...(opts.description !== undefined ? { description: opts.description } : {}),
            },
          );
          if (opts.json) return printJson(result);
          console.log(`Updated '${key}' in profile '${opts.profile}'.`);
        } catch (e) {
          printApiError(e);
          process.exit(1);
        }
      },
    );

  withExamples(update, [
    { note: "Change one key's value", run: "shipeasy i18n update home.cta 'Get started' --profile en:prod" },
    {
      note: "Value containing double quotes",
      run: "shipeasy i18n update home.title 'Welcome to \"ShipEasy\"' --profile en:prod",
    },
  ]);

  // ── i18n publish ───────────────────────────────────────────────────────────
  const publish = i18n
    .command("publish")
    .description("Publish a profile to the CDN (rebuilds KV manifest, purges cache)")
    .requiredOption("--profile <name>", "Profile name (e.g. 'default')")
    .option("--json", "Output as JSON")
    .option("--project <id>", "Project ID override")
    .action(async (opts: { profile: string; json?: boolean; project?: string }) => {
      try {
        const client = getApiClient(opts.project, { requireBinding: true });
        const profiles = await client.request<Array<{ id: string; name: string }>>(
          "GET",
          "/api/admin/i18n/profiles",
        );
        const profile = profiles.find((p) => p.name === opts.profile);
        if (!profile) {
          console.error(
            `Profile '${opts.profile}' not found. Existing: ${
              profiles.map((p) => p.name).join(", ") || "(none)"
            }. Create with: shipeasy i18n profiles create ${opts.profile}`,
          );
          process.exit(1);
        }
        const result = await client.request<unknown>(
          "POST",
          `/api/admin/i18n/profiles/${profile.id}/publish`,
          {},
        );
        if (opts.json) return printJson(result);
        console.log(`Published profile '${opts.profile}'.`);
      } catch (e) {
        printApiError(e);
        process.exit(1);
      }
    });

  withExamples(publish, [
    { note: "Publish a profile", run: "shipeasy i18n publish --profile en:prod" },
  ]);

  // ── i18n validate ──────────────────────────────────────────────────────────
  const validate = i18n
    .command("validate [paths...]")
    .description(
      "Check that every t('key', …) / i18n.t('key', 'fallback', vars) reference in code exists on the server",
    )
    .option("--profile <name>", "Restrict the check to a single profile (required with --push)")
    .option(
      "--push",
      "Push the missing keys to --profile, using each call's fallback as the value (insert-only)",
    )
    .option("--json", "Output as JSON")
    .option("--project <id>", "Project ID override")
    .action(
      async (
        paths: string[],
        opts: { profile?: string; push?: boolean; json?: boolean; project?: string },
      ) => {
        try {
          if (opts.push && !opts.profile) {
            console.error("--push needs --profile <name> (the profile the keys are added to).");
            process.exit(1);
          }
          const client = getApiClient(opts.project, { requireBinding: !!opts.push });
          const scanPaths = paths.length > 0 ? paths.map((p) => resolve(p)) : [process.cwd()];
          const candidates = await scanFiles(scanPaths, { keysOnly: true });
          const refs = collectKeyRefs(candidates);
          const interpolated = candidates
            .filter((c) => c.interpolated_fallback)
            .map((c) => ({
              key: c.suggested_key!,
              location: `${relative(process.cwd(), c.file) || c.file}:${c.line}`,
            }));
          const printInterpolated = () => {
            if (interpolated.length === 0) return;
            console.log(
              `\n${interpolated.length} fallback(s) are template literals with \${…} — the value is ` +
                "baked into the source string and no translation can carry it. " +
                "Use a {{var}} placeholder and pass the value in the vars argument:",
            );
            for (const w of interpolated) console.log(`  ! ${w.key}  ${w.location}`);
          };
          if (refs.size === 0) {
            const result = {
              status: "ok",
              message: "No i18n key references found in code.",
              missing_keys: [] as string[],
            };
            if (opts.json) return printJson(result);
            console.log(result.message);
            return;
          }

          let profileId: string | undefined;
          if (opts.profile) {
            const profiles = await client.request<Array<{ id: string; name: string }>>(
              "GET",
              "/api/admin/i18n/profiles",
            );
            const p = profiles.find((x) => x.name === opts.profile);
            if (!p) {
              console.error(`Profile '${opts.profile}' not found.`);
              process.exit(1);
            }
            profileId = p.id;
          }
          const query = profileId ? `?profile_id=${encodeURIComponent(profileId)}` : "";
          const remote = await client.request<Array<{ key: string }>>(
            "GET",
            `/api/admin/i18n/keys${query}`,
          );
          const remoteKeys = new Set(remote.map((r) => r.key));
          const missing = [...refs.values()].filter((r) => !remoteKeys.has(r.key));

          const pushed: string[] = [];
          let unpushable: string[] = [];
          if (opts.push && profileId && missing.length > 0) {
            const withValue = missing.filter((m) => m.fallback !== undefined);
            unpushable = missing.filter((m) => m.fallback === undefined).map((m) => m.key);
            const BATCH = 100;
            for (let i = 0; i < withValue.length; i += BATCH) {
              const batch = withValue
                .slice(i, i + BATCH)
                .map((m) => ({ key: m.key, value: m.fallback! }));
              const res = await client.request<{ added?: string[] }>(
                "POST",
                "/api/admin/i18n/keys",
                { profile_id: profileId, keys: batch, force: false },
              );
              pushed.push(...(res.added ?? batch.map((b) => b.key)));
            }
          }
          const pushedSet = new Set(pushed);
          const stillMissing = missing.filter((m) => !pushedSet.has(m.key));

          const status = stillMissing.length === 0 ? "ok" : "fail";
          const result = {
            status,
            checked: refs.size,
            missing_keys: stillMissing.map((m) => m.key),
            missing: stillMissing.map((m) => ({
              key: m.key,
              fallback: m.fallback ?? null,
              locations: m.locations,
            })),
            ...(opts.push ? { pushed, unpushable } : {}),
            interpolated_fallbacks: interpolated,
            message:
              status === "ok"
                ? pushed.length > 0
                  ? `Pushed ${pushed.length} missing key(s) to ${opts.profile}; all ${refs.size} referenced keys now exist.`
                  : `All ${refs.size} referenced keys exist on the server.`
                : `${stillMissing.length} key(s) missing from the server.`,
          };
          if (opts.json) {
            printJson(result);
            if (stillMissing.length > 0) process.exit(1);
            return;
          }
          if (pushed.length > 0) {
            console.log(`Pushed ${pushed.length} key(s) to ${opts.profile} (fallback as value):`);
            for (const k of pushed) console.log(`  + ${k}`);
            console.log("Run `shipeasy i18n publish --profile " + opts.profile + "` to ship them.\n");
          }
          console.log(result.message);
          for (const m of stillMissing) {
            const more = m.locations.length > 1 ? ` (+${m.locations.length - 1} more)` : "";
            console.log(`  • ${m.key}  ${m.locations[0]}${more}`);
          }
          if (unpushable.length > 0) {
            console.log(
              `\n${unpushable.length} missing key(s) have no static fallback, so --push could not ` +
                "add them — push their values with `shipeasy i18n push`.",
            );
          } else if (stillMissing.length > 0 && !opts.push && opts.profile) {
            console.log(
              `\nRe-run with --push to add them to ${opts.profile} using each call's fallback.`,
            );
          }
          printInterpolated();
          if (stillMissing.length > 0) process.exit(1);
        } catch (e) {
          printApiError(e);
          process.exit(1);
        }
      },
    );

  withExamples(validate, [
    { note: "Check all t('key') refs exist server-side", run: "shipeasy i18n validate ./src" },
    { note: "Restrict the check to one profile", run: "shipeasy i18n validate ./src --profile en:prod" },
    {
      note: "Add missing keys, using each i18n.t(key, fallback) fallback as the value",
      run: "shipeasy i18n validate ./src --profile en:prod --push",
    },
  ]);

  // ── i18n profiles {list,create} ────────────────────────────────────────────
  const profiles = i18n.command("profiles").description("Manage i18n locale profiles");

  const profilesList = profiles
    .command("list")
    .description("List i18n profiles for the current project")
    .option("--json", "Output as JSON")
    .option("--project <id>", "Project ID override")
    .action(async (opts: { json?: boolean; project?: string }) => {
      try {
        const client = getApiClient(opts.project);
        const rows = await client.request<
          Array<{ id: string; name: string; locales?: string[]; default_locale?: string }>
        >("GET", "/api/admin/i18n/profiles");
        if (opts.json) return printJson(rows);
        if (rows.length === 0) {
          console.log("No profiles found. Create one with: shipeasy i18n profiles create <name>");
          return;
        }
        printTable(
          ["Name", "Default locale", "Locales", "ID"],
          rows.map((r) => [
            r.name,
            r.default_locale ?? "—",
            (r.locales ?? []).join(", ") || "—",
            r.id.slice(0, 8),
          ]),
        );
      } catch (e) {
        printApiError(e);
        process.exit(1);
      }
    });

  withExamples(profilesList, [{ run: "shipeasy i18n profiles list" }]);

  const profilesCreate = profiles
    .command("create <name>")
    .description("Create an i18n profile (e.g. 'default', 'en:prod')")
    .option("--json", "Output as JSON")
    .option("--project <id>", "Project ID override")
    .action(
      async (
        name: string,
        opts: { json?: boolean; project?: string },
      ) => {
        try {
          const client = getApiClient(opts.project, { requireBinding: true });
          const created = await client.request<{ id: string; name: string }>(
            "POST",
            "/api/admin/i18n/profiles",
            // A profile is only a name — the API's request schema is strict, so
            // any extra field (the old locales / default_locale) is a 422.
            { name },
          );
          if (opts.json) return printJson(created);
          console.log(`Created profile '${created.name}' (id ${created.id.slice(0, 8)})`);
        } catch (e) {
          printApiError(e);
          process.exit(1);
        }
      },
    );

  withExamples(profilesCreate, [
    { note: "Create the English production profile", run: "shipeasy i18n profiles create en:prod" },
    { note: "Add a French one beside it", run: "shipeasy i18n profiles create fr:prod" },
  ]);

  // ── i18n glossary {list,set,archive} ───────────────────────────────────────
  // The stored translation glossary: terms with a fixed translation, do-not-
  // translate entries and house style rules, project-wide or per profile. Hand-
  // written (like the rest of `i18n`) so `set` can take a single term from flags
  // or a whole body from a file.
  const glossary = i18n
    .command("glossary")
    .description(
      "The translation glossary — fixed term translations, do-not-translate entries and house style rules every translate run applies",
    );

  type GlossaryTerm = {
    id: string;
    term: string;
    translation: string | null;
    doNotTranslate: boolean;
    note: string | null;
    profileName: string | null;
  };

  const glossaryList = glossary
    .command("list")
    .description(
      "List glossary terms. With --profile, the glossary that profile translates with (its own terms over the project-wide ones) and its house style",
    )
    .option("--profile <name>", "Target profile name or id (e.g. 'ru:prod'). Omit to list every scope")
    .option("--q <text>", "Only terms whose term or translation contains this text")
    .option("--json", "Output as JSON")
    .option("--project <id>", "Project ID override")
    .action(async (opts: { profile?: string; q?: string; json?: boolean; project?: string }) => {
      try {
        const client = getApiClient(opts.project);
        const qs = new URLSearchParams();
        if (opts.profile) qs.set("profile", opts.profile);
        if (opts.q) qs.set("q", opts.q);
        const res = await client.request<{ terms: GlossaryTerm[]; style: string[] }>(
          "GET",
          `/api/admin/i18n/glossary${qs.size ? `?${qs}` : ""}`,
        );
        if (opts.json) return printJson(res);
        if (res.terms.length === 0) {
          console.log("No glossary terms. Add one with: shipeasy i18n glossary set --term <term> --translation <text> --profile <name>");
        } else {
          printTable(
            ["Term", "Translation", "Scope", "Note", "ID"],
            res.terms.map((t) => [
              t.term,
              t.doNotTranslate ? "(do not translate)" : (t.translation ?? "—"),
              t.profileName ?? "project",
              t.note ?? "",
              t.id,
            ]),
          );
        }
        if (res.style.length > 0) {
          console.log("\nHouse style:");
          for (const rule of res.style) console.log(`  - ${rule}`);
        }
      } catch (e) {
        printApiError(e);
        process.exit(1);
      }
    });

  withExamples(glossaryList, [
    { note: "The glossary a Russian translate run uses", run: "shipeasy i18n glossary list --profile ru:prod" },
    { note: "Every term in every scope", run: "shipeasy i18n glossary list --json" },
  ]);

  const glossarySet = glossary
    .command("set")
    .description(
      "Add or overwrite glossary terms (matched case-insensitively) and replace house style rules, project-wide or for one --profile",
    )
    .option("--profile <name>", "Target profile name or id. Omit for project-wide terms and style")
    .option("--term <term>", "Source-language term to add or overwrite")
    .option("--translation <text>", "The translation every key must use for --term")
    .option("--do-not-translate", "Keep --term exactly as written in every locale")
    .option("--note <text>", "What --term means in this product, for the translator")
    .option(
      "--style <rule...>",
      "Replace the scope's house style rules (e.g. --style 'No trailing period' 'No em dash')",
    )
    .option(
      "--file <path>",
      'JSON body to send instead: { "terms": [{ "term", "translation", "doNotTranslate", "note" }], "style": [...] }',
    )
    .option("--json", "Output as JSON")
    .option("--project <id>", "Project ID override")
    .action(
      async (opts: {
        profile?: string;
        term?: string;
        translation?: string;
        doNotTranslate?: boolean;
        note?: string;
        style?: string[];
        file?: string;
        json?: boolean;
        project?: string;
      }) => {
        try {
          let body: Record<string, unknown> = {};
          if (opts.file) {
            const filePath = resolve(opts.file);
            if (!existsSync(filePath)) {
              console.error(`File not found: ${filePath}`);
              process.exit(1);
            }
            body = JSON.parse(readFileSync(filePath, "utf8")) as Record<string, unknown>;
          }
          body = buildGlossaryBody(opts, body);
          if (body.terms === undefined && body.style === undefined) {
            console.error("Nothing to set: pass --term, --style or --file.");
            process.exit(1);
          }
          const client = getApiClient(opts.project, { requireBinding: true });
          const res = await client.request<{
            added: string[];
            updated: string[];
            style: string[] | null;
          }>("PUT", "/api/admin/i18n/glossary", body);
          if (opts.json) return printJson(res);
          for (const t of res.added) console.log(`  + ${t}`);
          for (const t of res.updated) console.log(`  ~ ${t}`);
          if (res.style) console.log(`House style: ${res.style.length} rule(s)`);
        } catch (e) {
          printApiError(e);
          process.exit(1);
        }
      },
    );

  withExamples(glossarySet, [
    {
      note: "Fix how a domain word is translated into Russian",
      run: "shipeasy i18n glossary set --profile ru:prod --term provider --translation врач --note 'a clinician'",
    },
    { note: "A brand name every locale keeps", run: "shipeasy i18n glossary set --term Shipeasy --do-not-translate" },
    { note: "Project-wide house style", run: "shipeasy i18n glossary set --style 'No trailing period' 'No em dash'" },
  ]);

  const glossaryArchive = glossary
    .command("archive <id>")
    .description("Remove one glossary term. Translations already written are not changed")
    .option("--json", "Output as JSON")
    .option("--project <id>", "Project ID override")
    .action(async (id: string, opts: { json?: boolean; project?: string }) => {
      try {
        const client = getApiClient(opts.project, { requireBinding: true });
        const res = await client.request<{ ok: boolean }>(
          "DELETE",
          `/api/admin/i18n/glossary/${encodeURIComponent(id)}`,
        );
        if (opts.json) return printJson(res);
        console.log(`Removed glossary term ${id}`);
      } catch (e) {
        printApiError(e);
        process.exit(1);
      }
    });

  withExamples(glossaryArchive, [{ run: "shipeasy i18n glossary archive gls_01j7w8a1b2c3" }]);

  return i18n;
}
