import { brainBlock } from "@shipeasy/openapi/custom";

/**
 * `initialize` instructions the stdio MCP server advertises — what a client
 * reads on connect, before it has opened a single skill.
 *
 * Short on purpose: the tool catalogue carries the detail. What belongs here is
 * what no single tool description can say — how reads and writes differ on this
 * server, and the three project-brain habits, in the same words the launch
 * prompts and the hosted server use (`@shipeasy/openapi/custom` brain-words). An
 * agent that connects with no ops item in hand still reads the brief before it
 * designs and records a decision when a person makes one.
 *
 * Kept in one place so the server and its test cannot drift.
 */
export const MCP_INSTRUCTIONS = [
  "Shipeasy: feature flags, dynamic configs, kill switches, A/B experiments, metrics, i18n, the ops queue and the project brain, for the project this directory is bound to",
  "",
  "Reads work once signed in (`auth_check`). A write needs the directory bound to a project by a `.shipeasy` file, which `projects_upsert` writes",
  "",
  // The same three habits every launch prompt carries, in the same order.
  ...brainBlock(),
].join("\n");
