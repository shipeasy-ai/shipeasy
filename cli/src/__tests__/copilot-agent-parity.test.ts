import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BRAIN_HEADING, brainHabitLines } from "@shipeasy/openapi/custom";
import { buildCopilotAgentFile } from "../setup/copilot-agent";

// `shipeasy setup` writes `.github/agents/shipeasy.agent.md` from the builder in
// this repo; the dashboard shows (and commits, on one-click setup) the file from
// `@shipeasy/core`'s builder. A repo must get the same bytes either way.

describe("copilot agent file — brain habits", () => {
  it("ends with the three brain habits", () => {
    const { content } = buildCopilotAgentFile({ projectId: "prj_xyz" });
    const tail = [BRAIN_HEADING, ...brainHabitLines()].join("\n") + "\n";
    expect(content.endsWith(tail)).toBe(true);
    for (const tool of ["ops_brain_brief", "ops_brain_decide", "ops_brain_ingest"]) {
      expect(content).toContain(`\`${tool}\``);
    }
  });
});

// Byte parity with the monorepo builder. The marketplace is also checked out and
// tested on its own, where the monorepo file is simply not there.
const CORE = fileURLToPath(
  new URL("../../../../packages/core/src/connectors/copilot-agent-file.ts", import.meta.url),
);

describe.skipIf(!existsSync(CORE))("copilot agent file — parity with @shipeasy/core", () => {
  it("is byte-identical to the monorepo builder's output", async () => {
    const core = (await import(/* @vite-ignore */ CORE)) as {
      buildCopilotAgentFile: typeof buildCopilotAgentFile;
    };
    for (const opts of [
      { projectId: "prj_xyz" },
      { projectId: "e2e-project-id", mcpBaseUrl: "http://127.0.0.1:8788" },
    ]) {
      const mine = buildCopilotAgentFile(opts);
      const theirs = core.buildCopilotAgentFile(opts);
      expect(mine.path).toBe(theirs.path);
      expect(mine.content).toBe(theirs.content);
    }
  });
});
