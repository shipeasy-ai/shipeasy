import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BRAIN_HEADING, brainBlock, brainHabitLines } from "../src/custom/brain-words.js";

// The three brain habits are said in one voice everywhere an agent starts from.
// This file is the marketplace's copy; the monorepo's is
// `packages/core/src/connectors/brain-words.ts` (launch prompts, hosted MCP).

describe("brain words", () => {
  it("names the three tools, in the order a run meets them", () => {
    const lines = brainHabitLines();
    expect(lines).toHaveLength(3);
    expect(lines[0]).toContain("`ops_brain_brief`");
    expect(lines[0]).toContain("`shipeasy ops brain brief --item <n>`");
    expect(lines[1]).toContain("`ops_brain_decide`");
    expect(lines[2]).toContain("`ops_brain_ingest`");
  });

  it("asks for the brief of the work the prompt names", () => {
    expect(brainHabitLines(42)[0]).toContain("--item 42`");
    expect(brainHabitLines("T-12")[0]).toContain("--item T-12`");
    expect(brainHabitLines("")[0]).toContain("--item <n>`");
  });

  it("is the heading followed by the habits", () => {
    expect(brainBlock(7)).toEqual([BRAIN_HEADING, ...brainHabitLines(7)]);
  });
});

// Byte parity with the monorepo copy. The marketplace is also checked out and
// tested on its own, where the monorepo file is simply not there.
const CORE = fileURLToPath(
  new URL("../../../packages/core/src/connectors/brain-words.ts", import.meta.url),
);

describe.skipIf(!existsSync(CORE))("brain words — parity with @shipeasy/core", () => {
  it("says exactly what the monorepo copy says", async () => {
    const core = (await import(/* @vite-ignore */ CORE)) as typeof import("../src/custom/brain-words.js");
    expect(BRAIN_HEADING).toBe(core.BRAIN_HEADING);
    for (const target of [undefined, null, "", 42, "T-12"]) {
      expect(brainBlock(target)).toEqual(core.brainBlock(target));
    }
  });
});
