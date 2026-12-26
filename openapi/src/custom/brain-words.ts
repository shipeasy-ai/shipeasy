/**
 * What every agent is told about the project brain — three habits, in the order
 * a run meets them: read before designing, record a decision the moment a person
 * makes it, teach before closing out.
 *
 * MIRROR of the monorepo's `packages/core/src/connectors/brain-words.ts`. The
 * marketplace packages can't import `@shipeasy/core`, so the words live here once
 * for everything on this side that says them: the Copilot custom-agent file and
 * the agent-instructions block `shipeasy setup` writes (`cli/src/setup/`), and the
 * stdio MCP server's `initialize` instructions (`mcp/src/server.ts`). The hosted
 * MCP server and the launch prompts read the core copy. Same words everywhere, or
 * the brain is handed to a run in one place and never opened in another —
 * `__tests__/brain-words.test.ts` compares the two files whenever the monorepo is
 * checked out around this one.
 *
 * Dependency-free on purpose: the worker-bundled graph imports it.
 */

/** The line that introduces the three habits. */
export const BRAIN_HEADING =
  "Project brain — what the team already knows, and where what you learn goes:";

/**
 * The three habits, one line each. `target` is what the brief is asked for when the prompt names
 * it — an item number (`42`) or a trail handle (`T-12`); without one the line shows `<n>`.
 */
export function brainHabitLines(target?: string | number | null): string[] {
  const item = target == null || target === "" ? "<n>" : String(target);
  return [
    `- Before you design: read the brief — \`ops_brain_brief\` / \`shipeasy ops brain brief --item ${item}\` — ` +
      "the decisions, pitfalls and conventions tied to the work. Follow them, or say why not.",
    "- The moment a person makes a call: record it — `ops_brain_decide` (what was chosen, over what, why). " +
      "An answered `ops_questions_ask` question records itself.",
    "- Before you close out: teach what the work taught — `ops_brain_ingest` (a pitfall, a convention, " +
      "where the code lives).",
  ];
}

/** The heading and the three habits, as the block a prompt appends. */
export function brainBlock(target?: string | number | null): string[] {
  return [BRAIN_HEADING, ...brainHabitLines(target)];
}
