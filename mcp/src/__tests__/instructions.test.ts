import { describe, expect, it } from "vitest";
import { BRAIN_HEADING, brainHabitLines } from "@shipeasy/openapi/custom";
import { MCP_INSTRUCTIONS } from "../instructions.js";
import { GENERATED_MUTATES, GENERATED_TOOLS } from "../generated/tools.gen.js";
import { ALL_TOOLS } from "../tools/manifest.js";

describe("initialize instructions", () => {
  it("carries the three brain habits, in the launch prompts' words", () => {
    expect(MCP_INSTRUCTIONS).toContain([BRAIN_HEADING, ...brainHabitLines()].join("\n"));
  });

  // An instruction naming a tool the server does not register sends the agent
  // looking for something that is not there.
  it("names only tools this server registers", () => {
    const known = new Set(ALL_TOOLS.map((t) => t.name));
    const named = [...MCP_INSTRUCTIONS.matchAll(/`([a-z]+(?:_[a-z]+)+)`/g)].map((m) => m[1]);
    expect(named).toEqual(expect.arrayContaining(["ops_brain_brief", "ops_brain_decide", "ops_brain_ingest"]));
    expect(named.filter((n) => !known.has(n))).toEqual([]);
  });
});

// Read or write is decided by the HTTP method (GET reads) or an explicit
// `x-cli.readOnly`, never by the operationId. The old `list*`/`get*` prefix rule
// called `searchBrainNotes` a write, so an agent in an unbound directory got
// `notBound` for a search.
describe("read / write class", () => {
  it("lets every brain read run without a project binding", () => {
    for (const tool of [
      "ops_brain_search",
      "ops_brain_get",
      "ops_brain_brief",
      "ops_brain_status",
      "ops_brain_coverage",
      "ops_brain_graph",
      "ops_brain_sources",
    ]) {
      expect(GENERATED_MUTATES[tool], tool).toBe(false);
    }
  });

  it("still guards the brain writes", () => {
    expect(GENERATED_MUTATES.ops_brain_decide).toBe(true);
    expect(GENERATED_MUTATES.ops_brain_ingest).toBe(true);
  });

  it("classes a GET as a read whatever it is called, and a marked POST too", () => {
    // GET, operationId `previewTrailMarketingAsset`
    expect(GENERATED_MUTATES.trails_marketing_preview).toBe(false);
    // POST with `x-cli.readOnly: true` — the window rides the body
    expect(GENERATED_MUTATES.metrics_series).toBe(false);
    expect(GENERATED_MUTATES.errors_series).toBe(false);
  });

  it("advertises exactly the reads as read-only tools", () => {
    const wrong = GENERATED_TOOLS.filter(
      (t) => (t.annotations?.readOnlyHint === true) === GENERATED_MUTATES[t.name],
    ).map((t) => t.name);
    expect(wrong).toEqual([]);
  });
});
