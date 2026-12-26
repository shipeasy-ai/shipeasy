import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Command } from "commander";
import { describe, expect, it } from "vitest";
import { isReadOperation, resolvePositional } from "../../scripts/op-shape.mjs";
import type { GenCtx } from "../commands/_gen-runtime";
import { registerGeneratedCommands } from "../generated/commands.gen";

// The generator's own decisions, and the invariants its OUTPUT must hold. A
// mistake here never fails the build: `ops brain search <q>` shipped for weeks
// accepting a query it then left out of the request.

describe("resolvePositional", () => {
  const op = {
    pathParams: [{ name: "id", description: "The flag id", schema: { type: "string" } }],
    bodyProps: [{ name: "title", schema: { type: "string", description: "One line" }, required: true }],
    queryParams: [
      { name: "slug", required: true, description: "The note's slug", schema: { type: "string" } },
      { name: "q", required: false, description: "Free text", schema: { type: "string" } },
    ],
  };

  it("sends a path param in the path and a body property in the body", () => {
    expect(resolvePositional("id", op)).toMatchObject({ src: "path", required: true });
    expect(resolvePositional("title", op)).toMatchObject({ src: "body", required: true });
  });

  // The defect: a positional naming a query param resolved to "body", where no
  // such property existed, so the argument was parsed and never sent.
  it("sends a positional that names a query param in the query", () => {
    expect(resolvePositional("slug", op)).toMatchObject({ src: "query", required: true });
    expect(resolvePositional("q", op)).toMatchObject({ src: "query", required: false });
  });

  it("prefers the path, then the body, then the query when a name repeats", () => {
    const both = { ...op, bodyProps: [...op.bodyProps, { name: "slug", schema: {}, required: false }] };
    expect(resolvePositional("slug", both).src).toBe("body");
  });

  it("fails generation on a positional that would be sent nowhere", () => {
    expect(() => resolvePositional("nope", op, "getThing (things get)")).toThrow(
      /getThing \(things get\): x-cli\.positional "nope"/,
    );
    expect(() => resolvePositional("title", { ...op, bodyProps: null })).toThrow(/never sent/);
  });
});

describe("isReadOperation", () => {
  it("reads on GET, whatever the operation is called", () => {
    expect(isReadOperation("get", { name: "search" })).toBe(true);
    expect(isReadOperation("GET", undefined)).toBe(true);
  });

  it("writes on every other method unless the spec marks the op read-only", () => {
    for (const m of ["post", "put", "patch", "delete"]) expect(isReadOperation(m, {})).toBe(false);
    expect(isReadOperation("post", { readOnly: true })).toBe(true);
    expect(isReadOperation("post", { readOnly: false })).toBe(false);
  });
});

// ── the generated file itself ────────────────────────────────────────────────
const SRC = readFileSync(fileURLToPath(new URL("../generated/commands.gen.ts", import.meta.url)), "utf8");
const camel = (s: string) => s.replace(/[-_]([a-z0-9])/g, (_, c: string) => c.toUpperCase());

/** One entry per generated `.command()`: its arguments, flags and action line. */
function blocks(): { name: string; args: string[]; flags: string[]; action: string }[] {
  const out: { name: string; args: string[]; flags: string[]; action: string }[] = [];
  let cur: { name: string; args: string[]; flags: string[]; action: string } | null = null;
  for (const line of SRC.split("\n")) {
    const start = line.match(/^ {2}\w+\.command\("([^"]+)"\)/);
    if (start) {
      cur = { name: start[1], args: [], flags: [], action: "" };
      out.push(cur);
      continue;
    }
    if (!cur) continue;
    const arg = line.match(/^ {4}\.argument\("[<[]([^>\]]+)[>\]]"/);
    if (arg) cur.args.push(arg[1]);
    const flag = line.match(/^ {4}\.option\("--([a-z0-9-]+) /);
    if (flag) cur.flags.push(flag[1]);
    if (line.includes("await ctx.run(")) cur.action = line;
  }
  return out;
}

describe("generated commands", () => {
  const all = blocks();

  it("parses the whole generated tree", () => {
    expect(all.length).toBeGreaterThan(150);
    expect(all.every((b) => b.action.includes("api."))).toBe(true);
  });

  it("sends every positional argument it accepts", () => {
    const dead = all.flatMap((b) => {
      const call = b.action.slice(b.action.indexOf("api."));
      return b.args
        // `ident` as a value: `: ident`, `: str(ident)` — never only `opts.ident`.
        .filter((a) => !new RegExp(`[:(] ?${camel(a)}[,) ]`).test(call))
        .map((a) => `${b.name} <${a}>: ${call.slice(0, 80)}`);
    });
    expect(dead).toEqual([]);
  });

  it("never offers a flag for something already taken as an argument", () => {
    const dupes = all.flatMap((b) => b.args.filter((a) => b.flags.includes(a.replace(/_/g, "-"))).map((a) => `${b.name} --${a}`));
    expect(dupes).toEqual([]);
  });

  it("offers --data only where the request has a body to put it in", () => {
    const bogus = all.filter((b) => b.flags.includes("data") !== b.action.includes("json(opts.data)")).map((b) => b.name);
    expect(bogus).toEqual([]);
    // A GET has no body at all.
    const onRead = all.filter((b) => b.flags.includes("data") && b.action.includes("mutates: false")).map((b) => b.name);
    expect(onRead).toEqual([]);
  });
});

// ── and what a generated command actually puts on the wire ──────────────────
type Sent = { method: string; url: string; query?: unknown; path?: unknown; body?: unknown; mutates: boolean };

async function run(...argv: string[]): Promise<Sent> {
  let sent: Sent | undefined;
  const ctx: GenCtx = {
    async run({ mutates, invoke }) {
      const client = new Proxy(
        {},
        {
          get:
            (_t, method: string) =>
            (options: { url: string; query?: unknown; path?: unknown; body?: unknown }) => {
              sent = { method, url: options.url, query: options.query, path: options.path, body: options.body, mutates };
              return Promise.resolve({ data: {}, response: { ok: true, status: 200 } });
            },
        },
      );
      await invoke(client as never);
    },
  };
  const program = new Command().exitOverride();
  registerGeneratedCommands(program, ctx);
  await program.parseAsync(["node", "shipeasy", ...argv]);
  if (!sent) throw new Error(`no request sent for: ${argv.join(" ")}`);
  return sent;
}

describe("generated commands on the wire", () => {
  it("`ops brain search <q>` sends the query, as a read", async () => {
    const sent = await run("ops", "brain", "search", "checkout retry", "--status", "all", "--limit", "5");
    expect(sent).toMatchObject({
      method: "get",
      url: "/api/admin/brain/notes",
      query: { q: "checkout retry", status: "all", limit: 5 },
      mutates: false,
    });
  });

  it("`ops brain search` with no query still lists", async () => {
    const sent = await run("ops", "brain", "search", "--type", "decision");
    expect(sent.query).toEqual({ type: "decision" });
  });

  it("`ops brain get <slug>` sends the slug", async () => {
    const sent = await run("ops", "brain", "get", "flag/checkout", "--item", "42");
    expect(sent).toMatchObject({ method: "get", query: { slug: "flag/checkout", item: "42" }, mutates: false });
  });

  it("`ops brain brief` is a read that carries the work it is for", async () => {
    const sent = await run("ops", "brain", "brief", "--item", "T-12", "--paths", "apps/web/src,packages/core", "--limit", "3");
    expect(sent).toMatchObject({
      method: "get",
      url: "/api/admin/brain/brief",
      query: { item: "T-12", paths: "apps/web/src,packages/core", limit: 3 },
      mutates: false,
    });
  });

  it("`ops brain decide <title>` takes one --rejected per alternative", async () => {
    const sent = await run(
      "ops", "brain", "decide", "Capture retries stop at 3",
      "--chosen", "Retry 3 times, with backoff",
      "--rejected", "Retry until success",
      "--rejected", '{"label":"No retry","why":"loses recoverable captures"}',
      "--why", "A fourth retry lands after the idempotency key expires",
      "--by", "ada@example.com",
      "--item", "42",
      "--about", "apps/web/src/retry.ts",
      "--about", "flag/checkout",
      "--tags", "payments,checkout",
      "--as-of", "2026-12-25",
    );
    expect(sent).toMatchObject({ method: "post", url: "/api/admin/brain/decide", mutates: true });
    expect(sent.body).toEqual({
      title: "Capture retries stop at 3",
      chosen: "Retry 3 times, with backoff",
      rejected: ["Retry until success", { label: "No retry", why: "loses recoverable captures" }],
      why: "A fourth retry lands after the idempotency key expires",
      by: "ada@example.com",
      item: 42,
      about: ["apps/web/src/retry.ts", "flag/checkout"],
      tags: ["payments", "checkout"],
      as_of: "2026-12-25",
    });
  });

  it("`ops brain decide --item` takes an id as readily as a number", async () => {
    const sent = await run("ops", "brain", "decide", "Ship it", "--item", "fb_01HXYZ");
    expect(sent.body).toEqual({ title: "Ship it", item: "fb_01HXYZ" });
  });

  it("a read whose arguments ride a POST body needs no project binding", async () => {
    const sent = await run("metrics", "series", "m_1", "--from", "1", "--to", "2");
    expect(sent).toMatchObject({ method: "post", mutates: false });
  });
});
