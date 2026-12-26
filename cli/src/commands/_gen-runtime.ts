import type { Command } from "commander";
import { ApiError, printApiError } from "../api/client";
import { getGeneratedClient } from "../api/client";
import { printJson } from "../util/output";

/**
 * Runtime the generated command tree (`src/generated/commands.gen.ts`) is wired
 * against. The generated file is pure projection — all behaviour (group
 * creation, the binding guard, calling the generated sdk fn, unwrapping the
 * hey-api result, printing, error handling) lives here so it's hand-written and
 * testable. Custom commands in src/commands/ reuse the same helpers.
 */

/** hey-api's result envelope (response is absent on a network failure). */
type SdkResult = { data?: unknown; error?: unknown; response?: Response };

export interface GenCtx {
  run(opts: {
    /** Mutating commands require a bound project (or --project). */
    mutates: boolean;
    /** Calls a generated sdk fn with the configured client; returns its result. */
    invoke: (client: ReturnType<typeof getGeneratedClient>) => Promise<unknown>;
    /** Optional custom printer; defaults to JSON. */
    print?: (data: unknown) => void;
  }): Promise<void>;
}

/** The single ctx the generated tree + custom commands share. */
export const genCtx: GenCtx = {
  async run({ mutates, invoke, print }) {
    const client = getGeneratedClient({ requireBinding: mutates });
    try {
      const { data, error, response } = (await invoke(client)) as SdkResult;
      if (error || !response || !response.ok) {
        const body = error as { error?: string; code?: string } | undefined;
        const status = response?.status ?? 0;
        throw new ApiError(body?.error ?? `HTTP ${status}`, status, body?.code);
      }
      (print ?? printJson)(data);
    } catch (e) {
      printApiError(e);
      process.exit(1);
    }
  },
};

/** Create-or-get a nested command group, with the tag description as help. */
export function defineGroup(
  parent: Command,
  name: string,
  meta: { summary: string; help?: string; aliases?: string[] },
): Command {
  const existing = parent.commands.find((c) => c.name() === name);
  if (existing) return existing;
  const cmd = parent.command(name).description(meta.summary);
  if (meta.aliases?.length) for (const a of meta.aliases) cmd.alias(a);
  if (meta.help) cmd.addHelpText("after", `\n${meta.help}\n`);
  return cmd;
}

// ── option coercion (string flag value → typed body/query field) ────────────
// Each returns `undefined` when the flag was not supplied, so `clean()` drops it.
export const str = (v: unknown): string | undefined => (v === undefined ? undefined : String(v));
/** A clearable string flag (`X | null` in the spec): the literal `null` sends JSON null. */
export const strOrNull = (v: unknown): string | null | undefined =>
  v === undefined ? undefined : v === null || v === "null" ? null : String(v);
export const num = (v: unknown): number | undefined => {
  if (v === undefined) return undefined;
  const n = Number(v);
  if (Number.isNaN(n)) throw new ApiError(`expected a number, got "${String(v)}"`, 400);
  return n;
};
export const bool = (v: unknown): boolean | undefined => {
  if (v === undefined) return undefined;
  const s = String(v).toLowerCase();
  if (["true", "1", "yes", "on"].includes(s)) return true;
  if (["false", "0", "no", "off"].includes(s)) return false;
  throw new ApiError(`expected true|false, got "${String(v)}"`, 400);
};
/**
 * A token-list flag (tag names, emails, enum values): a comma list
 * (`ios,checkout`) — entries trimmed, blanks dropped — or anything `json()`
 * takes, so a JSON array and `null` keep working.
 */
export const list = (v: unknown): unknown => {
  if (v === undefined) return undefined;
  // A repeated flag (`--tags ios --tags checkout`) arrives as one entry per
  // occurrence; each may itself be a comma list.
  if (Array.isArray(v)) {
    if (v.length === 1) return list(v[0]);
    return v.flatMap((x) => {
      const one = list(x);
      return Array.isArray(one) ? one : one == null ? [] : [one];
    });
  }
  if (typeof v !== "string") return v;
  const s = v.trim();
  if (s.startsWith("[") || s === "null") return json(s);
  return s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
};
/**
 * Commander option parser for a repeatable flag: keeps every occurrence
 * (`--rejected Two --rejected Five` → `["Two", "Five"]`) instead of the last one.
 */
export const collect = (value: string, previous: unknown): string[] =>
  Array.isArray(previous) ? [...(previous as string[]), value] : [value];
/**
 * A free-text array flag (steps, rejected options, paths): one item per
 * occurrence, taken verbatim — a sentence may hold commas, so nothing is split.
 * An occurrence that is a JSON array is spread, a JSON object is one item, and a
 * lone `null` clears the field, so everything `json()` took keeps working.
 */
export const items = (v: unknown): unknown => {
  if (v === undefined) return undefined;
  const parts = Array.isArray(v) ? v : [v];
  if (parts.length === 1 && typeof parts[0] === "string" && parts[0].trim() === "null") return null;
  const out: unknown[] = [];
  for (const part of parts) {
    if (typeof part !== "string") {
      out.push(part);
      continue;
    }
    const s = part.trim();
    if (s.startsWith("[") || s.startsWith("{")) {
      try {
        const parsed: unknown = JSON.parse(s);
        if (Array.isArray(parsed)) out.push(...parsed);
        else out.push(parsed);
        continue;
      } catch {
        // A sentence that merely starts with a bracket ("[WIP] rename") is text.
      }
    }
    out.push(part);
  }
  return out;
};
/**
 * A flag whose value is one of several scalar kinds with a string among them
 * (`"T-12" | 42`): a JSON primitive when the value is one (`42`, `true`,
 * `null`), the word itself otherwise — `json()` would reject a bare word.
 */
export const scalar = (v: unknown): unknown => {
  if (v === undefined) return undefined;
  if (typeof v !== "string") return v;
  try {
    const parsed: unknown = JSON.parse(v);
    if (parsed === null || typeof parsed !== "object") return parsed;
  } catch {
    // not JSON — a bare word
  }
  return v;
};
export const json = (v: unknown): unknown => {
  if (v === undefined) return undefined;
  if (typeof v !== "string") return v;
  try {
    return JSON.parse(v);
  } catch {
    throw new ApiError(`expected JSON, got "${v}"`, 400);
  }
};

/**
 * Drop undefined keys (so optional flags don't send `undefined`) and erase the
 * static type: the body/query is assembled from runtime-coerced CLI flags, which
 * can't be statically reconciled with the strict generated request types — the
 * server (and the generated zod) validate it. Returns `never` so it satisfies
 * any sdk-fn body/query parameter.
 */
export function clean(obj: Record<string, unknown>): never {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) if (v !== undefined) out[k] = v;
  return out as unknown as never;
}
