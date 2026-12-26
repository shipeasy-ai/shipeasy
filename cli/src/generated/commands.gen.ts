// AUTO-GENERATED from @shipeasy/openapi by scripts/gen-commands.mjs — DO NOT EDIT.
// The full CLI command tree, projected from the spec's tags + x-cli, calling
// the generated sdk fns. Regenerate with `pnpm gen:cli`.
import type { Command } from "commander";
import * as api from "@shipeasy/openapi/client";
import { type GenCtx, defineGroup, num, bool, str, strOrNull, list, json, clean } from "../commands/_gen-runtime.js";

export function registerGeneratedCommands(program: Command, ctx: GenCtx): void {
  const g_metrics = defineGroup(program, "metrics", { summary: "Metrics: the event-backed queries that drive tracking dashboards and experiment success / guardrail measurement.", help: "Metrics: the event-backed queries that drive tracking dashboards and\nexperiment success / guardrail measurement.\n\n**Definition.** Each metric pins one source event (`event_name`), one\naggregation, and (for `sum`/`avg`/quantile) a numeric value label. The\nquery is expressed as the DSL string (`query`, e.g. `sum(purchase, amount)`)\nor its typed IR (`query_ir`) — supply exactly one.\n\n**Identity.** Keyed by a stable `name` (single segment or `folder.name`).\nResolve endpoints accept the `id` or the `name`.\n\n**Deletion.** Archive (soft-delete). Blocked while the metric is attached\nto a running experiment — stop those first.", aliases: [] });
  const g_ops = defineGroup(program, "ops", { summary: "Operational queue: the unified table of bug reports, feature requests, and auto-filed error/alert tickets, all over `/api/admin/ops`.", help: "Operational queue: the unified table of bug reports, feature requests, and\nauto-filed error/alert tickets, all over `/api/admin/ops`. One `create`\nendpoint files either user type (`type: bug | feature_request`); list, get,\nupdate, and link-pr are unified across every type. Also exposes the\n`notify` escalation bell and the read-only Slack-channels list used to\nresolve alert-rule notification targets.\n\n**Handles.** A queue item is addressed by its per-project `number` (e.g. `7`)\nor its full id — the API resolves either.", aliases: [] });
  const g_projects = defineGroup(program, "projects", { summary: "Projects: the account-level container every other resource is scoped to.", help: "Projects: the account-level container every other resource is scoped to.\n\n**Account-level, not bound-project-level.** Both operations resolve from the caller's credential rather than the `.shipeasy`-bound project — `current` reads the project the auth header maps to, and `upsert` find-or-creates under the session's owner. Neither touches the local `.shipeasy` binding; recording the result there is a consumer side-effect layered on top.\n\n**Idempotent upsert.** A project is keyed by `(owner_email, domain)`. Calling `upsert` again with the same domain returns the existing project with `created: false`, so it is safe to run on every install.", aliases: [] });
  const g_tags = defineGroup(program, "tags", { summary: "Tags: free-form, project-scoped labels any item can carry — queue items (bugs, feature requests, error/alert tickets), flags, configs, killswitches, metrics, tracked errors, alert rules, and experiments all share one tag roster.", help: "Tags: free-form, project-scoped labels any item can carry — queue items\n(bugs, feature requests, error/alert tickets), flags, configs,\nkillswitches, metrics, tracked errors, alert rules, and experiments all\nshare one tag roster.\n\n**Identity.** A tag is its name, unique case-insensitively per project. A\ntag is born the first time it's attached — there is no separate create.\n\n**Addressing.** An item is named by `entityType` + its handle (an ops\nitem's number, a resource's name, or any id). `set` replaces the full tag\nset; `update` adds/removes names incrementally.", aliases: [] });
  const g_trails = defineGroup(program, "trails", { summary: "Trails: the unit of shipping, from intent through merge to release.", help: "Trails: the unit of shipping, from intent through merge to release. A trail\nis created on purpose — from scratch, or with **Ship this** on a queue item\n— and holds what was asked for (a title and a body with the outcome and the\nacceptance criteria), every pull request worked under it (each a *change*),\nthe queue items discovered while it was worked, reviewed or released, and\nthe flags, kill switches, experiments, metrics, alert rules and i18n keys\nit ships. It replaces the pull request as the thing that is reviewed and\nmerged, and it owns the decision to release.\n\n**Loop.** Start a coding agent on the trail (`start`). It opens pull\nrequests and links them (`link-pr`). Every push to a change is scored by\nthe project's review agents (a value, a rationale and findings per agent);\nmerge gates read branch freshness, approvals, open findings, blocking evals,\nCI checks, discovered items and the release gates into one verdict. When a\nchange fails, the server re-fires the coding agent with the findings, up to\nthe gates' `fixRounds`. Findings that are real but out of scope are promoted\nto queue items (`promote-finding`) rather than fixed in passing.\n\n**Phase.** `planning`, `building`, `reviewing`, `ready`, `releasing`,\n`shipped`, `closed`. After the last open change merges the trail is\n`releasing` until its flags are fully rolled out and its experiments decided.\n\n**Handles.** A trail is addressed by its per-project handle (`T-12`) or its\nid. A queue item belongs to at most one trail.\n\n**Approve and merge are a person's call.** They are accepted only from a\ndashboard session or a device-auth CLI session, and are not exposed as MCP\ntools.\n\nThe v1 item routes (`/api/admin/ops/{handle}/trail/...`) remain as aliases\nthat resolve the item's trail and answer `404` when it has none.", aliases: [] });
  const g_metrics_events = defineGroup(g_metrics, "events", { summary: "Events: the catalog of event names (and their typed properties) that metric queries reference.", help: "Events: the catalog of event names (and their typed properties) that metric queries reference.\n\n**Auto-discovery.** The SDK's `/collect` ingest path records any unknown event name it receives as a `pending` row (`pending: 1`) so you can review it. Metrics defined on a pending event fail until it is approved.\n\n**Approval.** `POST /{id}/approve` promotes a pending event to usable (`pending: 0`), optionally declaring its folder/description/properties in the same call. Registering a brand-new event via `POST` that matches a pending name approves it instead of failing with a conflict.\n\n**Properties.** Each event can declare typed properties (`name`, `type` of `string|number|boolean`, `required`). On update/approve the `properties` array replaces the full set — there is no merge.\n\n**Deletion.** Soft-delete (the user-facing verb is `archive`). Blocked while any metric still references the event — delete those metrics first.", aliases: [] });
  const g_ops_activity = defineGroup(g_ops, "activity", { summary: "The change history of queue items — status, priority, owner and tag moves, edits, comments, acknowledgements, and every pull-request event (linked, unlinked, merged, closed unmerged).", help: "The change history of queue items — status, priority, owner and tag moves,\nedits, comments, acknowledgements, and every pull-request event (linked,\nunlinked, merged, closed unmerged). Read it per item or across the whole\nproject, filtered by kind and time, to learn what changed since a given\nmoment instead of diffing status lists.", aliases: [] });
  const g_ops_agents = defineGroup(g_ops, "agents", { summary: "Connected AI agents — one per authenticated trigger connector (Claude / Cursor / Copilot).", help: "Connected AI agents — one per authenticated trigger connector (Claude /\nCursor / Copilot). The read-only roster behind agent assignment\nand the `ops ack` agent types: an AI ack (`ops ack <handle> --agent\n<type>`) requires the type to appear here, so this list is where an\n`AGENT_NOT_CONNECTED` error sends you.", aliases: [] });
  const g_ops_alerts = defineGroup(g_ops, "alerts", { summary: "Alert rules: the metric-threshold definitions the analysis cron evaluates each run.", help: "Alert rules: the metric-threshold definitions the analysis cron evaluates each run.\n\n**What fires.** Each rule binds a `metricId`, a `comparator` (`gt`/`gte`/`lt`/`lte`), and a `threshold`. On every cron pass the cron aggregates the metric over the trailing `windowHours` and raises an alert at `severity` when `value comparator threshold` holds.\n\n**Immutable metric.** The bound metric (and its aggregation) is fixed at create time — there is no update path for `metricId`. Tune `threshold`/`comparator`/`windowHours`/`severity`/`name`/`enabled` instead, or delete + recreate to repoint the rule at a different metric.\n\n**Delivery.** `notify` optionally targets a Slack channel and/or email for this rule; `null` falls back to the project's default notification settings. Slack targets require a connected Slack connector.", aliases: ["ar"] });
  const g_ops_attachments = defineGroup(g_ops, "attachments", { summary: "Screenshots, recordings, and files attached to a bug or feature request — the evidence a QA lane captures at verification time.", help: "Screenshots, recordings, and files attached to a bug or feature request —\nthe evidence a QA lane captures at verification time. Upload by base64\nbytes or a public https URL; append-only.", aliases: [] });
  const g_ops_brain = defineGroup(g_ops, "brain", { summary: "The project brain — a knowledge graph of notes and typed links that grows on its own from the work (every item, trail, PR, file, flag and metric is a note, linked the moment anything mentions it) and from knowledge sent in, which is reconciled into what is already known: later and stronger sources rewrite weaker or older ones, and every rewrite keeps a revision.", help: "The project brain — a knowledge graph of notes and typed links that grows\non its own from the work (every item, trail, PR, file, flag and metric is\na note, linked the moment anything mentions it) and from knowledge sent\nin, which is reconciled into what is already known: later and stronger\nsources rewrite weaker or older ones, and every rewrite keeps a revision.\nSearch it before you design; teach it what you learned.", aliases: [] });
  const g_ops_checklist = defineGroup(g_ops, "checklist", { summary: "The to-do checklist inside a feature or bug item — the things being implemented, kept in the item's body instead of in comments.", help: "The to-do checklist inside a feature or bug item — the things being\nimplemented, kept in the item's body instead of in comments. The dev (or a\ncoding agent) adds lines and ticks them `done` as they land; QA marks each\ndone line `verified`, or `returned` with a note that says what is still\nwrong, which hands it back to the dev. `ops get` carries the list as\n`checklist`, so an agent reads its work order with the item.", aliases: [] });
  const g_ops_comments = defineGroup(g_ops, "comments", { summary: "Comments on a queue item — the discussion thread that hangs off any bug, feature request, or auto-filed error/alert ticket.", help: "Comments on a queue item — the discussion thread that hangs off any bug,\nfeature request, or auto-filed error/alert ticket. Append a comment or read\nthe thread; one level of threaded replies via `parentId`.\n\n**Mentions.** `@teammate` in a body raises an in-app notification for that\nperson; `@shipeasy` asks Jarvis (the AI agent) to read the item and reply.\nComments authored by Jarvis carry `authorType: system`.", aliases: [] });
  const g_ops_fired_alerts = defineGroup(g_ops, "fired-alerts", { summary: "Fired alerts: the conditions the platform has actually raised — metric-rule crossings, armed kill switches, experiment SRM/peek guards, and guardrail breaches.", help: "Fired alerts: the conditions the platform has actually raised — metric-rule\ncrossings, armed kill switches, experiment SRM/peek guards, and guardrail\nbreaches. Raised only by the platform (UI killswitch handlers plus the\nworker analysis consumer and alerts cron), never filed by hand; deduped per\n`(source, dedupeKey)` with auto-resolve when the condition clears. This\nsurface lists them and triages one (status flip + person/agent owner). The\n*rules* that define metric-threshold alerts are the sibling alert-rules\nresource.", aliases: [] });
  const g_ops_investigations = defineGroup(g_ops, "investigations", { summary: "Investigation records on a queue item — the structured, read-only write-ups an AI agent produces while working it (findings / a blocking question / QA notes), plus the `working` run rows an ack or an AI hand-off opens.", help: "Investigation records on a queue item — the structured, read-only write-ups\nan AI agent produces while working it (findings / a blocking question / QA\nnotes), plus the `working` run rows an ack or an AI hand-off opens. This is\nthe AI-write seam the cockpit's detail panel renders: `list` reads what a\nprevious run found, `create` appends a new record, and `update` fills in the\n`working` run record you were handed (findings, PR, confidence) as you work.", aliases: [] });
  const g_ops_memory = defineGroup(g_ops, "memory", { summary: "Project memory — what the project learned from every ticket it shipped or declined: decisions from answered questions, QA findings, the files each feature lives in, and the PR that shipped it.", help: "Project memory — what the project learned from every ticket it shipped or\ndeclined: decisions from answered questions, QA findings, the files each\nfeature lives in, and the PR that shipped it. Derived from the tickets'\nown records and rebuilt when they change. Search it before you start a\nticket so you build on what was decided instead of rediscovering it.", aliases: [] });
  const g_ops_qa_notes = defineGroup(g_ops, "qa-notes", { summary: "Typed QA notes on a queue item — the QA follow-up that is not discussion.", help: "Typed QA notes on a queue item — the QA follow-up that is not discussion.\nEach note is one of four kinds: `narrowing` (only part of the bug still\nfails), `clarification` (changes what \"fixed\" means), `verification` (a\n`pass` / `fail` verdict on a fix) or `correction` (withdraws an earlier\nframing). Notes are append-only, carry their author and time, and render in\ntheir own section of the item's detail panel, separate from the comment\nthread. A failing verification offers a \"Reopen item\" action in the\ndashboard; it is always an explicit click, never a side effect of `create`.", aliases: [] });
  const g_ops_qa_questions = defineGroup(g_ops, "qa-questions", { summary: "Questions put to QA on a queue item — for when the person or agent working an item does not know the answer and wants QA's call without a build or a meeting.", help: "Questions put to QA on a queue item — for when the person or agent working\nan item does not know the answer and wants QA's call without a build or a\nmeeting. `ask` records the question; QA (a person, or an agent assigned the\nQA role) finds the backlog with `ops list --qa-questions open`, reads the\nitem (`ops get` carries a `qaQuestions` field), and `answer`s it. Answers\nare plain text and the asker reads them back with `list` or `ops get`.", aliases: [] });
  const g_ops_questions = defineGroup(g_ops, "questions", { summary: "Structured questions an agent asks the team about a queue item — the `AskUserQuestion` shape: a short `header`, the `question`, 2–4 `options` (label + description), and `multiSelect` for checkboxes instead of radios.", help: "Structured questions an agent asks the team about a queue item — the\n`AskUserQuestion` shape: a short `header`, the `question`, 2–4 `options`\n(label + description), and `multiSelect` for checkboxes instead of radios.\nEvery question also accepts a free-text \"Other\" answer. Open questions sit\nat the very top of the item's detail panel and mark the row in the queue.\n\n**Asking.** `ask` posts 1–4 questions at once. Several agents (or several\nruns) may have questions open on the same item at the same time.\n\n**Getting the answer back.** `delivery: resume` (the default for a run\nlaunched through a trigger connector) re-fires that same agent on the\nitem once every question its run asked is answered, continuing the same\nrun record with the answers in the prompt. `delivery: poll` (the default\nfor a live, connector-less session such as Claude Code in a terminal)\nfires nothing — call `list` until the status reads `completed`.", aliases: [] });
  const g_ops_review_agents = defineGroup(g_ops, "review-agents", { summary: "The evals that score every push to a trail's changes — risk, confidence, security, code review, slop, or your own.", help: "The evals that score every push to a trail's changes — risk, confidence,\nsecurity, code review, slop, or your own. Each is run by one of the\nproject's coding-agent triggers (spending that agent's quota) and reports a\n0–100 score or a yes/no signal with a polarity and a passing threshold. A\nblocking agent's failing eval blocks the merge.", aliases: [] });
  const g_ops_routing_rules = defineGroup(g_ops, "routing-rules", { summary: "Tag automation rules — the project's \"when an item carries tag X, do Y\" settings.", help: "Tag automation rules — the project's \"when an item carries tag X, do Y\"\nsettings. A rule matches newly filed queue items by tag (or ticket type)\nand assigns a person, hands the item to a connected coding agent, sets\nstatus or priority, or subscribes emails. Rules run in order; `create`\nappends one without touching the rest.", aliases: [] });
  const g_ops_trail_gates = defineGroup(g_ops, "trail-gates", { summary: "The project's merge and release requirements for trails — the branch is up to date, enough human approvals, no open findings at or above a severity, every blocking eval passes, CI checks pass, no discovered item is open at a priority, and the release gates (ships dark, rollback, measured, guarded, copy).", help: "The project's merge and release requirements for trails — the branch is up\nto date, enough human approvals, no open findings at or above a severity,\nevery blocking eval passes, CI checks pass, no discovered item is open at\na priority, and the release gates (ships dark, rollback, measured, guarded,\ncopy). Each gate is evaluated or off, and blocking or report-only. Also the\nfix-round cap, the attribution window and per-repo check overrides.", aliases: [] });
  const g_ops_trigger = defineGroup(g_ops, "trigger", { summary: "Recurring coding-agent triggers: the scheduled, unattended runs that burn down the ops queue in `--pr` mode (one PR per fixed item; nothing auto-merges).", help: "Recurring coding-agent triggers: the scheduled, unattended runs that burn\ndown the ops queue in `--pr` mode (one PR per fixed item; nothing\nauto-merges). Shipeasy can fire three providers directly — Claude routines,\nCursor cloud agents and Copilot cloud agents — registered here as trigger connectors (idempotent per provider\nkey). Other platforms (Codex, Gemini, Windsurf, Cline, OpenClaw, OpenCode,\nContinue) schedule on their own surface — typically a GitHub Actions\n`schedule:` cron running the platform's headless CLI with the shared\ntrigger prompt.", aliases: [] });
  const g_release = defineGroup(program, "release", { summary: "Feature delivery — flags, killswitches, dynamic configs, A/B experiments, and the universes they bucket in.", help: "Release: the feature-delivery surface. One roof over the five resources\nthat decide which code path a user gets — feature gates (flags),\nkillswitches, dynamic configs, A/B/n experiments, and the universes that\nbucket them — each exposed as its own subcommand group.\n\n**Groups.**\n- `flags` — boolean feature gates: AND-combined targeting rules + a percentage rollout (basis points), evaluated on the SDK hot path.\n- `killswitch` (`ks`) — per-env boolean overrides for incident response; no rules, no rollout, versioned per environment.\n- `configs` — JSON-Schema-validated structured values with a draft → publish workflow, delivered per environment.\n- `experiments` — randomised A/B/n assignment plus the analysis pipeline (t-test, sequential testing, SRM detection); `universes` hold the shared bucketing space and holdouts the experiments draw from.\n\n**Delivery model.** Every write rebuilds the project's KV blob and purges\nthe CDN — SDKs poll at the plan interval and never touch the database on\nthe hot path. The destructive verb is `archive` (soft-delete), never\n`delete`.\n\nRun `shipeasy release <group> --help` for the full contract of each group.", aliases: [] });
  const g_release_configs = defineGroup(g_release, "configs", { summary: "Dynamic configs: JSON-Schema-validated structured values delivered to SDKs and editable per environment with a draft/publish workflow.", help: "Dynamic configs: JSON-Schema-validated structured values delivered to SDKs and editable per environment with a draft/publish workflow.\n\n**Identity.** Each config is keyed by `name` in `folder.name` form (e.g. `pricing.tiers`). Immutable after create.\n\n**Schema-first.** Every config carries a JSON Schema (draft 2020-12, top-level `type: 'object'`). Every published value is validated against it.\n\n**Drafts → publish.** Per-env edits go through `PUT /{id}/drafts` (stages a value) then `POST /{id}/publish` (promotes to a new version). The flat `PATCH /{id}` republishes on **every** env in one shot — bypassing drafts.\n\n**Versioning.** Each publish bumps the per-env `version` monotonically. SDKs deliver the latest published version for each env.", aliases: [] });
  const g_release_experiments = defineGroup(g_release, "experiments", { summary: "A/B/n experiments: randomised group assignment plus the analysis pipeline (t-test, sequential testing, SRM detection) on top of a universe.", help: "A/B/n experiments: randomised group assignment plus the analysis pipeline (t-test, sequential testing, SRM detection) on top of a universe.\n\n**Identity.** Stable `name` (a-z, 0-9, `_`/`-`, max 64 chars). Immutable after create.\n\n**Lifecycle.** `draft → running → stopped → archived`. Transition via `POST /{id}/status`. An archived experiment that never started can be restored with `archived → draft`; restarting an archived experiment directly is not allowed.\n\n**Allocation.** `allocation_pct` (basis points, 0–10000) is the share of the targeted audience enrolled; `groups[].weight` (must sum to 10000) splits the enrolled audience. `targeting_gate` narrows the eligible audience before allocation.\n\n**Immutable while running.** `allocation_pct`, `groups`, `salt`, `universe`, `params` cannot be edited on a running experiment — stop it first.\n\n**Metrics.** Attach via `POST /{id}/metrics`. Each metric has a role: `goal` drives the decision, `guardrail` blocks ship on regression, `secondary` is informational.\n\n**Analysis.** Daily cron writes results to D1. Read via `GET /{id}/results` (latest per metric/group/day) or `GET /{id}/timeseries` (full history). `POST /{id}/reanalyze` requeues the analysis pass.", aliases: [] });
  const g_release_flags = defineGroup(g_release, "flags", { summary: "Feature gates: boolean flags evaluated at runtime against project rules + a percentage rollout.", help: "Feature gates: boolean flags evaluated at runtime against project rules + a percentage rollout.\n\n**Identity.** Each gate is keyed by a stable `name` (a-z, 0-9, `_`/`-`, max 64 chars) which is what SDKs pass to `Shipeasy.checkGate(user, '<name>')`. The `name` is immutable — rename means delete + recreate.\n\n**Evaluation model.** A gate returns `true` when (a) `enabled` is true, and (b) the caller satisfies the gate's rules. There are two evaluation shapes:\n- **Flat** — `rules` (AND-combined predicates) gate the caller, then `rollout_pct` (basis points, 0–10000) hashes them into a bucket. Used for simple `is in X% rollout` gates.\n- **Gatekeeper stack** — an ordered array of `condition` and `rollout` sub-gates, evaluated top-to-bottom; first match wins. Used to express `internal-only ∪ 1% beta ∪ 50% public` in one gate. When `stack` is present it takes precedence over the flat fields.\n\n**Rules.** Each rule is `{ attr, op, value }`. Supported ops: `eq`, `neq`, `in`, `not_in`, `gt`, `gte`, `lt`, `lte`, `contains`, `regex`. Attribute names match the keys on the SDK evaluation context (e.g. `country`, `plan`, `email`).\n\n**Rollout basis points.** `rollout_pct` is in **basis points**, not percent. `0` = 0%, `100` = 1%, `5000` = 50%, `10000` = 100%. This allows sub-1% precision (e.g. `7` = 0.07%).\n\n**Lifecycle.** Create dark (`rollout_pct: 0`) → attach rules → ramp via PATCH → flip kill-switch via `disable`/`enable` → delete once retired. Deletion is blocked while a running experiment references the gate as a targeting gate.", aliases: [] });
  const g_release_killswitch = defineGroup(g_release, "killswitch", { summary: "Killswitches: per-env boolean overrides for kill-style operational toggles.", help: "Killswitches: per-env boolean overrides for kill-style operational toggles. Optimised for incident response — no rules, no rollout, just a flat boolean (plus optional per-key overrides) versioned per environment.\n\n**Identity.** Each killswitch is keyed by `name` in `folder.name` form (e.g. `payments.checkout`). Immutable after create.\n\n**Per-env values.** Every killswitch stores one version stream per env (`dev`, `stage`, `prod`). A `PATCH` with `value`/`switches` applies to **every** env in one shot (publishes a new version per env). To touch a single env, use `PUT /{id}/switch` and friends.\n\n**Switches map.** Optional `switches: { key: bool }` overrides the flat `value` for specific named call sites — useful for region/feature-scoped kills.\n\n**Versioning.** Each publish (create, update, set-switch, unset-switch) bumps the per-env `version` monotonically. SDKs deliver the latest published version.", aliases: ["ks"] });
  const g_trails_items = defineGroup(g_trails, "items", { summary: "Queue items on a trail.", help: "Queue items on a trail. An item surfaces on a trail in one of eight ways\n(`origin`, `finding`, `agent`, `person`, `post_merge`, `cleanup`,\n`attached`, `plan`) and belongs to at most one, and to at most one of\nits milestones. File a new one on a trail with `ops bug --trail`; attach\nan existing one or move it between milestones here.", aliases: [] });
  const g_trails_marketing = defineGroup(g_trails, "marketing", { summary: "The emails, posts and ads a trail's marketing channels deliver.", help: "The emails, posts and ads a trail's marketing channels deliver. Each is a\ndraft until it is submitted, and goes out only once it is approved — by a\nperson, or by autopilot on a trail where a person turned that on\n(`autopilot.limits.marketing.approve`); never by an agent or a key. Every\nlink is UTM-tagged on approve\nso signups are credited to the asset; an approved asset waits in\n`scheduled` until its timing (at release, at full rollout, after the goal,\nor a milestone) arrives. Emails are sent by the platform; posts and ads\nare handed off to a person who records the URL.", aliases: [] });
  const g_trails_marketing_lists = defineGroup(g_trails, "marketing-lists", { summary: "Uploaded contact lists a trail's marketing email can go to.", help: "Uploaded contact lists a trail's marketing email can go to. Every list\ncarries its uploader's consent attestation; a list without one cannot be\nchosen. Archiving a list stops it being chosen for new emails.", aliases: [] });
  const g_trails_marketing_media = defineGroup(g_trails, "marketing-media", { summary: "Images and videos a trail's marketing uses: uploaded, fetched from a URL, or generated by the project's connected media generator (Higgsfield, on the project's own key and inside the spend limits a person set).", help: "Images and videos a trail's marketing uses: uploaded, fetched from a\nURL, or generated by the project's connected media generator\n(Higgsfield, on the project's own key and inside the spend limits a\nperson set). Each gets a stable public link that a post, an email or an\nad can carry, so the platform it goes out on can fetch it. Archiving\none takes its link down.", aliases: [] });
  const g_trails_milestones = defineGroup(g_trails, "milestones", { summary: "Ordered, named stages inside a trail, each with an optional target date.", help: "Ordered, named stages inside a trail, each with an optional target date.\nAn item is in at most one milestone; progress is counted per milestone\nand for the trail, and the build works the trail milestone by milestone.\nApproving a plan creates the milestones its breakdown lists. Removing a\nmilestone leaves its items on the trail, in no milestone.", aliases: [] });
  const g_trails_resources = defineGroup(g_trails, "resources", { summary: "The flags, configs, kill switches, experiments, metrics, alert rules, events and i18n keys a trail ships or depends on, each with a role (`ships_behind`, `rollback`, `measures`, `guards`, `copy`, `touched`) and its live state.", help: "The flags, configs, kill switches, experiments, metrics, alert rules,\nevents and i18n keys a trail ships or depends on, each with a role\n(`ships_behind`, `rollback`, `measures`, `guards`, `copy`, `touched`) and\nits live state. The release gates and the release phase read these links.", aliases: [] });
  const g_release_experiments_universes = defineGroup(g_release_experiments, "universes", { summary: "Universes: the shared bucketing space all experiments draw from.", help: "Universes: the shared bucketing space all experiments draw from.\n\n**Identity.** Each universe is keyed by a stable `name` (a-z, 0-9, `_`/`-`, max 64 chars). Experiments reference it via `universe: '<name>'`. The name is immutable.\n\n**Unit of randomisation.** `unit_type` selects the attribute hashed into a 0–9999 bucket — default `user_id` for per-user randomisation, `account_id` to keep a whole account in the same group.\n\n**Holdout.** `holdout_range` is an inclusive `[lo, hi]` bucket range (0–9999) reserved for measurement — callers hashed into the holdout are excluded from every experiment in the universe. Pro plan or higher.\n\n**Deletion.** Blocked while any non-archived experiment references the universe — archive those first.", aliases: [] });
  const g_release_flags_attributes = defineGroup(g_release_flags, "attributes", { summary: "Targeting attributes: the auto-inferred schema of user-context keys the platform has observed in evaluation calls.", help: "Targeting attributes: the auto-inferred schema of user-context keys the\nplatform has observed in evaluation calls. Read-only — populated by the\nSDK hot path, surfaced here so you can see which keys (and value types)\nare available when writing gate/experiment targeting rules.", aliases: [] });
  const g_release_flags_templates = defineGroup(g_release_flags, "templates", { summary: "Targeting-rule templates: reusable `{ attr, op, value }` rule definitions (country, email-domain, region presets, …).", help: "Targeting-rule templates: reusable `{ attr, op, value }` rule definitions\n(country, email-domain, region presets, …). Read-only built-ins ship with\nthe platform; each project can also save its own. To target by\ncountry/plan/region, list templates, copy the matching template's `rules`,\nsubstitute the concrete value(s), and pass them to `release flags create`.", aliases: [] });

  g_metrics.command("list")
    .description("List metrics")
    .option("--q <value>", "Case-insensitive substring filter across the resource's human-readable text columns (e.g. `name`, `title`, `description`). OR-matched across those columns; omit to return everything.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listMetrics({ client, query: clean({ q: str(opts.q) }), body: json(opts.data) as never }) });
    });
  g_metrics.command("create")
    .description("Create a metric")
    .argument("<name>", "Stable metric key. Single segment or `folder.name`; lowercase letters, digits, `_`/`-`; max 128 chars.")
    .option("--display-name <value>", "What a human calls the metric — \"Checkout revenue\" beside the `checkout.revenue` that identifies it. Unlike `name` it is free text, it is editable, and nothing addresses the metric by it: the dashboard leads with it and falls back to `name` when it is absent, so a metric nobody named simply reads as its key. Send `null` to clear it.")
    .option("--folder <value>", "Optional folder name grouping items in the dashboard. Alphanumeric, `_` or `-` (no `/`). Part of the SDK lookup key (`<folder>/<name>`).")
    .option("--event-name <value>", "Source event the query reads from.")
    .option("--query <value>", "Metric query DSL string, e.g. `sum(purchase, amount)`. The alternative to `query_ir`. Every label the query references — in filters, the value position, `by (…)`, or `without (…)` — must exist as a property on the tracked event's payload; a query over a label the event never carries validates fine but returns empty results.")
    .option("--winsorize-pct <value>", "Winsorise percentile (1–99) to clamp outliers. Defaults to 99.")
    .option("--default-min-effect-of-interest <value>", "Default minimum effect of interest (relative, 0–1) — the smallest change in this metric worth acting on, used as the power-planning baseline. Intrinsic to the metric; an experiment overrides it per-attachment with `min_effect_of_interest` when a specific decision has a different cost/risk bar. `null` to omit.")
    .option("--direction <value>", "Desired direction of movement. `higher_better` (default), `lower_better`, or `neutral` (guardrail).")
    .option("--unit <value>", "Display unit (e.g. `ms`, `%`, `$`), or `null` when unitless.")
    .option("--display <value>", "How the metric's series is DRAWN, as opposed to what it measures. Both parts used to be DSL functions (`expected(q, seasonal)`, `forecast(q, …)`), which meant turning a band on minted a different metric; they are properties now, so every chart of the metric picks them up and nothing that JUDGES the metric — an alert rule, the experiment analyzer — reads them at all.")
    .option("--query-ir <value>", "A metric definition as a typed expression tree — the structured alternative to the `query` DSL string, and what the API stores. Exactly one of `query` / `query_ir` is supplied per metric body; `query` is the same definition written as text, and is the spelling to prefer.")
    .action(async (name, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createMetric({ client, body: clean({ name: name, display_name: strOrNull(opts.displayName), folder: strOrNull(opts.folder), event_name: str(opts.eventName), query: str(opts.query), winsorize_pct: num(opts.winsorizePct), default_min_effect_of_interest: num(opts.defaultMinEffectOfInterest), direction: str(opts.direction), unit: strOrNull(opts.unit), display: json(opts.display), query_ir: json(opts.queryIr) }) }) });
    });
  g_metrics.command("show")
    .description("Get a metric")
    .argument("<id>", "Stable opaque metric id (`met_…`) or the metric's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getMetric({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_metrics.command("update")
    .description("Update a metric")
    .argument("<id>", "Stable opaque metric id (`met_…`) or the metric's `name`.")
    .option("--display-name <value>", "What a human calls the metric — \"Checkout revenue\" beside the `checkout.revenue` that identifies it. Unlike `name` it is free text, it is editable, and nothing addresses the metric by it: the dashboard leads with it and falls back to `name` when it is absent, so a metric nobody named simply reads as its key. Send `null` to clear it.")
    .option("--folder <value>", "Optional folder name grouping items in the dashboard. Alphanumeric, `_` or `-` (no `/`). Part of the SDK lookup key (`<folder>/<name>`).")
    .option("--event-name <value>", "Source event the query reads from.")
    .option("--query <value>", "Metric query DSL string, e.g. `sum(purchase, amount)`. The alternative to `query_ir`. Every label the query references — in filters, the value position, `by (…)`, or `without (…)` — must exist as a property on the tracked event's payload; a query over a label the event never carries validates fine but returns empty results.")
    .option("--winsorize-pct <value>", "Winsorise percentile (1–99) to clamp outliers. Defaults to 99.")
    .option("--default-min-effect-of-interest <value>", "Default minimum effect of interest (relative, 0–1) — the smallest change in this metric worth acting on, used as the power-planning baseline. Intrinsic to the metric; an experiment overrides it per-attachment with `min_effect_of_interest` when a specific decision has a different cost/risk bar. `null` to omit.")
    .option("--direction <value>", "Desired direction of movement. `higher_better` (default), `lower_better`, or `neutral` (guardrail).")
    .option("--unit <value>", "Display unit (e.g. `ms`, `%`, `$`), or `null` when unitless.")
    .option("--display <value>", "How the metric's series is DRAWN, as opposed to what it measures. Both parts used to be DSL functions (`expected(q, seasonal)`, `forecast(q, …)`), which meant turning a band on minted a different metric; they are properties now, so every chart of the metric picks them up and nothing that JUDGES the metric — an alert rule, the experiment analyzer — reads them at all.")
    .option("--query-ir <value>", "A metric definition as a typed expression tree — the structured alternative to the `query` DSL string, and what the API stores. Exactly one of `query` / `query_ir` is supplied per metric body; `query` is the same definition written as text, and is the spelling to prefer.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateMetric({ client, path: { id: id }, body: clean({ display_name: strOrNull(opts.displayName), folder: strOrNull(opts.folder), event_name: str(opts.eventName), query: str(opts.query), winsorize_pct: num(opts.winsorizePct), default_min_effect_of_interest: num(opts.defaultMinEffectOfInterest), direction: str(opts.direction), unit: strOrNull(opts.unit), display: json(opts.display), query_ir: json(opts.queryIr) }) }) });
    });
  g_metrics.command("archive")
    .description("Archive a metric")
    .argument("<id>", "Stable opaque metric id (`met_…`) or the metric's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.deleteMetric({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_metrics.command("experiments")
    .description("List experiments using a metric")
    .argument("<id>", "Stable opaque metric id (`met_…`) or the metric's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listMetricExperiments({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_metrics.command("unarchive")
    .description("Unarchive a metric")
    .argument("<id>", "Stable opaque metric id (`met_…`) or the metric's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.unarchiveMetric({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_metrics.command("series")
    .description("Get a metric's time series")
    .argument("<id>", "Stable opaque metric id (`met_…`).")
    .option("--from <value>", "Window start, epoch seconds (inclusive).")
    .option("--to <value>", "Window end, epoch seconds (exclusive). Must be greater than `from`.")
    .option("--bucket <value>", "Bucket width in seconds (60s–86400s/1d). Defaults to `3600` (hourly). Each returned point is floor-aligned to this width.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getMetricSeries({ client, path: { id: id }, body: clean({ from: num(opts.from), to: num(opts.to), bucket: num(opts.bucket) }) }) });
    });
  g_ops.command("list")
    .description("List the operational queue")
    .option("--type <value>", "Filter by item type, or `all` (the default). Every type a returned item can carry is filterable, including the auto-filed ones.")
    .option("--status <value>", "Filter by one lifecycle status, `unresolved` for every status that is not `resolved` or `wont_fix`, or `all` for every status. Defaults to `all` over HTTP; the CLI and MCP tool default to `unresolved`, so pass `all` there to include resolved and won't-fix items. The two parked states — the human-gated holding state (`pending_approval`) and the \"not now\" shelf (`backlog`) — are excluded from `unresolved` and `all`, and returned only when requested as the exact status.", "unresolved")
    .option("--priority <value>", "Filter by triage priority, or `all` (the default). Items with no priority set are returned only under `all`.")
    .option("--scope <value>", "`ready` narrows to the items ready to be picked up right now: status `open`, no open run (nobody has acked it and is still working), and either unowned (no person and no agent) or reopened (sent back to `open` after an earlier run finished). Leave `status` unset with it. `all` (the default) applies no such narrowing.")
    .option("--qa-questions <value>", "`open` narrows to the items with at least one unanswered QA question — the backlog QA answers first (read each with `ops get`, answer with `ops qa-questions answer`). `all` (the default) applies no such narrowing.")
    .option("--limit <value>", "Page size — max items to return (1–500). A page shorter than `limit` is the last one.")
    .option("--offset <value>", "Number of items to skip before the page starts. Defaults to 0. The order is stable, so `offset += limit` walks the queue page by page.")
    .option("--owner <value>", "Narrow to items owned by one person OR one agent. Matches a person by `users.id`, email, or display name, and an agent by connector id, display name, or kebab-case handle — e.g. `owner=Claude` or `owner=alice@acme.dev`. Case-insensitive exact match.")
    .option("--reporter <value>", "Narrow to items filed by one reporter — an email, matched case-insensitive and exact against `reporterEmail`. Items with no reporter never match. While set, `status=all` also returns `pending_approval` items: public intake files every ticket as `pending_approval`, and a reporter must see the ticket they just filed.")
    .option("--closed-since <value>", "ISO-8601 timestamp. Items still being worked are always returned; `resolved` and `wont_fix` items only when they closed at or after this time (see `closedAt`). Combines with `status` like any other filter.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listOpsItems({ client, query: clean({ type: str(opts.type), status: str(opts.status), priority: str(opts.priority), scope: str(opts.scope), qaQuestions: str(opts.qaQuestions), limit: num(opts.limit), offset: num(opts.offset), owner: str(opts.owner), reporter: str(opts.reporter), closedSince: str(opts.closedSince) }), body: json(opts.data) as never }) });
    });
  g_ops.command("create")
    .description("File a queue item (bug or feature request) — pass --type.")
    .argument("<title>", "One-line bug title (no leading/trailing whitespace).")
    .option("--type <value>", "Discriminator — files a bug.")
    .option("--steps-to-reproduce <value>", "How to reproduce the bug.")
    .option("--actual-result <value>", "What actually happened.")
    .option("--expected-result <value>", "What was expected instead.")
    .option("--priority <value>", "Initial triage priority, or `null`.")
    .option("--status <value>", "Initial lifecycle status; defaults to `open` when omitted.")
    .option("--assignee-id <value>", "The `users.id` of the person to assign as owner at creation, or `null`.")
    .option("--delegate-connector-id <value>", "The agent connector the filer chose to delegate this item to at creation. When set, the server launches that one agent and skips any tag-rule auto-launch, so the filer's choice prevails and only one run starts.")
    .option("--subscribers <value>", "Emails of teammates to subscribe to this item's Slack pings at creation.")
    .option("--tags <value>", "Tag names to label the item with, e.g. `[\"ios\", \"checkout\"]`. Each name is matched case-insensitively against the project's existing tags and reuses that tag (keeping its stored casing) when one matches; a name with no match creates a new project tag.")
    .option("--reporter-email <value>", "Email of the reporter, or `null`.")
    .option("--page-url <value>", "URL of the page the bug relates to, or `null`.")
    .option("--user-agent <value>", "Reporter's user-agent string, or `null`.")
    .option("--viewport <value>", "Reporter's viewport (e.g. `1280x720`), or `null`.")
    .option("--context <value>", "Arbitrary capture context, or `null`.")
    .option("--notify <value>", "Where this bug's completion notification lands.")
    .option("--trail <value>", "File the bug on this trail (`T-12` or the trail's id) instead of the open queue. An agent that hits something outside its intent files it here rather than fixing it in place. The item records `discoveredSource` as `agent` (or `person` when a person files it) and the change and push the filer was on.")
    .option("--description <value>", "What the feature is.")
    .option("--use-case <value>", "Why it's needed / the use case.")
    .action(async (title, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createOpsItem({ client, body: clean({ title: title, type: str(opts.type), stepsToReproduce: str(opts.stepsToReproduce), actualResult: str(opts.actualResult), expectedResult: str(opts.expectedResult), priority: strOrNull(opts.priority), status: str(opts.status), assigneeId: strOrNull(opts.assigneeId), delegateConnectorId: str(opts.delegateConnectorId), subscribers: list(opts.subscribers), tags: list(opts.tags), reporterEmail: strOrNull(opts.reporterEmail), pageUrl: strOrNull(opts.pageUrl), userAgent: strOrNull(opts.userAgent), viewport: strOrNull(opts.viewport), context: json(opts.context), notify: str(opts.notify), trail: str(opts.trail), description: str(opts.description), useCase: str(opts.useCase) }) }) });
    });
  g_ops.command("bug")
    .description("File a bug report.")
    .argument("<title>", "One-line bug title (no leading/trailing whitespace).")
    .option("--steps-to-reproduce <value>", "How to reproduce the bug.")
    .option("--actual-result <value>", "What actually happened.")
    .option("--expected-result <value>", "What was expected instead.")
    .option("--priority <value>", "Initial triage priority, or `null`.")
    .option("--status <value>", "Initial lifecycle status; defaults to `open` when omitted.")
    .option("--assignee-id <value>", "The `users.id` of the person to assign as owner at creation, or `null`.")
    .option("--delegate-connector-id <value>", "The agent connector the filer chose to delegate this item to at creation. When set, the server launches that one agent and skips any tag-rule auto-launch, so the filer's choice prevails and only one run starts.")
    .option("--subscribers <value>", "Emails of teammates to subscribe to this item's Slack pings at creation.")
    .option("--tags <value>", "Tag names to label the item with, e.g. `[\"ios\", \"checkout\"]`. Each name is matched case-insensitively against the project's existing tags and reuses that tag (keeping its stored casing) when one matches; a name with no match creates a new project tag.")
    .option("--reporter-email <value>", "Email of the reporter, or `null`.")
    .option("--page-url <value>", "URL of the page the bug relates to, or `null`.")
    .option("--user-agent <value>", "Reporter's user-agent string, or `null`.")
    .option("--viewport <value>", "Reporter's viewport (e.g. `1280x720`), or `null`.")
    .option("--context <value>", "Arbitrary capture context, or `null`.")
    .option("--notify <value>", "Where this bug's completion notification lands.")
    .option("--trail <value>", "File the bug on this trail (`T-12` or the trail's id) instead of the open queue. An agent that hits something outside its intent files it here rather than fixing it in place. The item records `discoveredSource` as `agent` (or `person` when a person files it) and the change and push the filer was on.")
    .action(async (title, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createOpsItem({ client, body: clean({ title: title, stepsToReproduce: str(opts.stepsToReproduce), actualResult: str(opts.actualResult), expectedResult: str(opts.expectedResult), priority: strOrNull(opts.priority), status: str(opts.status), assigneeId: strOrNull(opts.assigneeId), delegateConnectorId: str(opts.delegateConnectorId), subscribers: list(opts.subscribers), tags: list(opts.tags), reporterEmail: strOrNull(opts.reporterEmail), pageUrl: strOrNull(opts.pageUrl), userAgent: strOrNull(opts.userAgent), viewport: strOrNull(opts.viewport), context: json(opts.context), notify: str(opts.notify), trail: str(opts.trail), type: "bug" }) }) });
    });
  g_ops.command("feature")
    .description("File a feature request.")
    .argument("<title>", "One-line feature-request title (no leading/trailing whitespace).")
    .option("--description <value>", "What the feature is.")
    .option("--use-case <value>", "Why it's needed / the use case.")
    .option("--priority <value>", "Initial triage priority, or `null`.")
    .option("--status <value>", "Initial lifecycle status; defaults to `open` when omitted.")
    .option("--assignee-id <value>", "The `users.id` of the person to assign as owner at creation, or `null`.")
    .option("--delegate-connector-id <value>", "The agent connector the filer chose to delegate this item to at creation. When set, the server launches that one agent and skips any tag-rule auto-launch, so the filer's choice prevails and only one run starts.")
    .option("--subscribers <value>", "Emails of teammates to subscribe to this item's Slack pings at creation.")
    .option("--tags <value>", "Tag names to label the item with, e.g. `[\"ios\", \"checkout\"]`. Each name is matched case-insensitively against the project's existing tags and reuses that tag (keeping its stored casing) when one matches; a name with no match creates a new project tag.")
    .option("--reporter-email <value>", "Email of the reporter, or `null`.")
    .option("--page-url <value>", "URL of the page the request relates to, or `null`.")
    .option("--user-agent <value>", "Reporter's user-agent string, or `null`.")
    .option("--context <value>", "Arbitrary capture context, or `null`.")
    .option("--notify <value>", "Where this request's completion notification lands.")
    .option("--trail <value>", "File the request on this trail (`T-12` or the trail's id) instead of the open queue. The item records `discoveredSource` as `agent` (or `person` when a person files it).")
    .action(async (title, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createOpsItem({ client, body: clean({ title: title, description: str(opts.description), useCase: str(opts.useCase), priority: strOrNull(opts.priority), status: str(opts.status), assigneeId: strOrNull(opts.assigneeId), delegateConnectorId: str(opts.delegateConnectorId), subscribers: list(opts.subscribers), tags: list(opts.tags), reporterEmail: strOrNull(opts.reporterEmail), pageUrl: strOrNull(opts.pageUrl), userAgent: strOrNull(opts.userAgent), context: json(opts.context), notify: str(opts.notify), trail: str(opts.trail), type: "feature_request" }) }) });
    });
  g_ops.command("get")
    .description("Get one queue item")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--include <value>", "`linked` inlines the content of every other member of the item's link group as `linkedItems`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getOpsItem({ client, path: { handle: handle }, query: clean({ include: str(opts.include) }), body: json(opts.data) as never }) });
    });
  g_ops.command("update")
    .description("Update a queue item")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--title <value>", "New bug title (no leading/trailing whitespace).")
    .option("--steps-to-reproduce <value>", "Updated reproduction steps.")
    .option("--actual-result <value>", "Updated actual result.")
    .option("--expected-result <value>", "Updated expected result.")
    .option("--status <value>", "Lifecycle status of a queue item. The working flow is `open` → `in_progress` → `ready_for_qa` → `resolved` (or `wont_fix`, terminal from any earlier stage). `blocked` marks an item that can't progress until an external dependency clears — a working state a human sets and clears. `ready_for_qa` is what a developer sets once a fix lands; `resolved` is the QA sign-off, normally flipped in the dashboard after verification — set it directly from code only when the fix has been verified end-to-end. `investigating_by_ai` is a system-owned display state — set when the AI agent (Jarvis) picks an item up to investigate, never chosen by a human — so it is shown but not offered as a manual choice. `pending_approval` is the one human-gated holding state: it parks an item OUT of the work queue until a human promotes it to `open` in the dashboard, so `GET /api/admin/ops` excludes it under `status=all`/default and returns it only when requested as an exact `status`. It covers untriaged inbound that must never be auto-implemented — connector requests filed from a customer's connectors panel, and questions funnelled in from the \"Stuck in onboarding?\" assistant — where approving means flipping the status to `open`. Two earlier values were removed in favour of this single gate: `triage` (the onboarding-help bucket, now `pending_approval`) and `triaged` (a redundant \"looked at but not started\" step, now plain `open`). `backlog` is the team's \"accepted, not now\" shelf: an item someone decided is worth keeping but is not scheduled. Like `pending_approval` it is held OUT of the work queue — excluded from `unresolved` and `all`, never auto-launched to an agent, returned only when requested as the exact status — and it lives on the dashboard's Backlog page instead of the ops board. Promoting an item means flipping it to `open` (or delegating it to an agent); anyone, person or agent, may shelve an item by setting `backlog`. Not to be confused with the `backlog` value of `OpsInvestigationState`, which means \"no automation has touched it\".")
    .option("--priority <value>", "Triage priority, or `null` when not set (in an update, `null` clears it).")
    .option("--github-pr-number <value>", "Link (or, when `null`, unlink) a GitHub pull request to this bug.")
    .option("--notify <value>", "Where this item's completion notification lands, or `null`.")
    .option("--description <value>", "Updated description.")
    .option("--use-case <value>", "Updated use case.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateOpsItem({ client, path: { handle: handle }, body: clean({ title: str(opts.title), stepsToReproduce: str(opts.stepsToReproduce), actualResult: str(opts.actualResult), expectedResult: str(opts.expectedResult), status: str(opts.status), priority: strOrNull(opts.priority), githubPrNumber: num(opts.githubPrNumber), notify: str(opts.notify), description: str(opts.description), useCase: str(opts.useCase) }) }) });
    });
  g_ops.command("link-pr")
    .description("Link a fixing PR")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--pr-number <value>", "PR number to ADD to the item's linked PRs (re-linking one already linked is a no-op). `null` unlinks EVERY PR on the item.")
    .option("--pr-url <value>", "Explicit PR URL. Required for error/alert tickets (no GitHub issue to derive the URL from).")
    .option("--unlink <value>", "Remove just this PR (`prNumber`, or `prUrl` when given) from the item instead of adding it.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.linkPrToOpsItem({ client, path: { handle: handle }, body: clean({ prNumber: num(opts.prNumber), prUrl: str(opts.prUrl), unlink: bool(opts.unlink) }) }) });
    });
  g_ops.command("links")
    .description("Link related items")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--add-blocked-by <value>", "Items (number or id) to record as blocking this one. Already-linked items are a no-op.")
    .option("--remove-blocked-by <value>", "Items (number or id) to stop recording as blocking this one. Unlinked items are a no-op.")
    .option("--add-blocking <value>", "Items (number or id) this one blocks. Already-linked items are a no-op.")
    .option("--remove-blocking <value>", "Items (number or id) this one should stop blocking. Unlinked items are a no-op.")
    .option("--duplicate-of <value>", "Mark this item as a duplicate of another (number or id), replacing any earlier canonical; `null` clears it. Omit to leave it unchanged. While the canonical is still open, the item closes as `wont_fix`; a canonical that is already `resolved`/`wont_fix` leaves the item's status alone.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateOpsLinks({ client, path: { handle: handle }, body: clean({ addBlockedBy: list(opts.addBlockedBy), removeBlockedBy: list(opts.removeBlockedBy), addBlocking: list(opts.addBlocking), removeBlocking: list(opts.removeBlocking), duplicateOf: strOrNull(opts.duplicateOf) }) }) });
    });
  g_ops.command("group")
    .description("Update a linked group")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id — any member of the group.")
    .option("--status <value>", "Lifecycle status of a queue item. The working flow is `open` → `in_progress` → `ready_for_qa` → `resolved` (or `wont_fix`, terminal from any earlier stage). `blocked` marks an item that can't progress until an external dependency clears — a working state a human sets and clears. `ready_for_qa` is what a developer sets once a fix lands; `resolved` is the QA sign-off, normally flipped in the dashboard after verification — set it directly from code only when the fix has been verified end-to-end. `investigating_by_ai` is a system-owned display state — set when the AI agent (Jarvis) picks an item up to investigate, never chosen by a human — so it is shown but not offered as a manual choice. `pending_approval` is the one human-gated holding state: it parks an item OUT of the work queue until a human promotes it to `open` in the dashboard, so `GET /api/admin/ops` excludes it under `status=all`/default and returns it only when requested as an exact `status`. It covers untriaged inbound that must never be auto-implemented — connector requests filed from a customer's connectors panel, and questions funnelled in from the \"Stuck in onboarding?\" assistant — where approving means flipping the status to `open`. Two earlier values were removed in favour of this single gate: `triage` (the onboarding-help bucket, now `pending_approval`) and `triaged` (a redundant \"looked at but not started\" step, now plain `open`). `backlog` is the team's \"accepted, not now\" shelf: an item someone decided is worth keeping but is not scheduled. Like `pending_approval` it is held OUT of the work queue — excluded from `unresolved` and `all`, never auto-launched to an agent, returned only when requested as the exact status — and it lives on the dashboard's Backlog page instead of the ops board. Promoting an item means flipping it to `open` (or delegating it to an agent); anyone, person or agent, may shelve an item by setting `backlog`. Not to be confused with the `backlog` value of `OpsInvestigationState`, which means \"no automation has touched it\".")
    .option("--priority <value>", "Triage priority, or `null` when not set (in an update, `null` clears it).")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateOpsGroup({ client, path: { handle: handle }, body: clean({ status: str(opts.status), priority: strOrNull(opts.priority) }) }) });
    });
  g_ops.command("ack")
    .description("Ack an item (start a run)")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--agent <value>", "The AI agent type acking on the item's behalf — pass your own type when you are a coding agent (Claude Code passes `claude`, Cursor `cursor`, Copilot `copilot`). Omit entirely for a human ack by the authenticated caller.")
    .option("--session-id <value>", "The agent-run session id (e.g. Claude's `session_01…`), so the dashboard can deep-link to the exact run page. Omit when the harness has no session id.")
    .option("--launch <value>", "Whether an AI ack may FIRE the agent's connected trigger. Default `true`: an ack naming a connected agent, with no `sessionId`, starts a new provider run of that agent. Pass `false` to only record the ack — claim the item and open the run record — without starting anything, e.g. when you ARE that agent working the item yourself and have no session id to pass. Ignored on a human ack.")
    .option("--run-id <value>", "The run you were handed — the investigation id a fired run's prompt names, or the `runId` an earlier ack returned. Proves the open run is yours, so the ack adopts it instead of answering `409` `ALREADY_EXISTS`.")
    .option("--takeover <value>", "Replace another session's LIVE run on the item instead of being refused with `409` `ALREADY_EXISTS`. Only when you were asked to replace that session — two sessions on one item each open their own PR.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.ackOpsItem({ client, path: { handle: handle }, body: clean({ agent: str(opts.agent), sessionId: str(opts.sessionId), launch: bool(opts.launch), runId: str(opts.runId), takeover: bool(opts.takeover) }) }) });
    });
  g_ops.command("notify")
    .description("Raise an attention notification")
    .option("--title <value>", "One-line headline of what's blocked.")
    .option("--summary <value>", "One sentence: why it can't be fixed in code. Renders markdown.")
    .option("--steps <value>", "Ordered steps the human should take to unblock — self-contained (the human reads only this card, not the agent's transcript), 3–6 steps, each naming the exact file, command, env var, or dashboard page. Renders markdown.")
    .option("--href <value>", "Dashboard-relative deep link to the related item. `null` is accepted and treated as \"no link\".")
    .option("--dedupe-key <value>", "Stable per-escalation key (e.g. `feedback:7`) so re-runs dedupe to one row.")
    .action(async (opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.notifyOps({ client, body: clean({ title: str(opts.title), summary: str(opts.summary), steps: json(opts.steps), href: strOrNull(opts.href), dedupeKey: str(opts.dedupeKey) }) }) });
    });
  g_projects.command("current")
    .description("Show the current project")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getCurrentProject({ client, body: json(opts.data) as never }) });
    });
  program.command("whoami")
    .description("Show the current project")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getCurrentProject({ client, body: json(opts.data) as never }) });
    });
  g_projects.command("upsert")
    .description("Find-or-create a project by domain")
    .option("--domain <value>", "Lowercase bare hostname (e.g. `acme.com`, `app.acme.com`, `*.acme.com`), or `*` to allow any origin. Full URLs with `https://` are not accepted. The project is keyed by `(owner_email, domain)`, so a second call with the same domain returns the existing project.")
    .option("--name <value>", "Human-readable project name. Defaults to the domain on first create.")
    .action(async (opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.upsertProject({ client, body: clean({ domain: str(opts.domain), name: str(opts.name) }) }) });
    });
  g_projects.command("update")
    .description("Update the current project")
    .argument("<id>", "Stable opaque project id. Must match the caller's own project.")
    .option("--name <value>", "New project name.")
    .option("--domain <value>", "Lowercase bare hostname (e.g. `acme.com`, `app.acme.com`, `*.acme.com`), or `*` to allow any origin. Full URLs with `https://` are not accepted. The project is keyed by `(owner_email, domain)`, so a second call with the same domain returns the existing project.")
    .option("--slug <value>", "URL-safe identifier used in app URLs and SDK config. Lowercase letters, numbers, and hyphens; 2–48 chars; cannot start or end with a hyphen. The caller lowercases the raw slug before sending.")
    .option("--default-env <value>", "Default environment new resources are scoped to.")
    .option("--timezone <value>", "IANA timezone the project's daily analysis runs in.")
    .option("--stat-method <value>", "Statistical method the experiment analyzer uses.")
    .option("--sig-threshold <value>", "Significance threshold (alpha) for experiment analysis.")
    .option("--auto-rollback <value>", "Whether a failing guardrail auto-rolls back the experiment.")
    .option("--min-sample-days <value>", "Minimum number of days an experiment must run before it can be called.")
    .option("--module-translations <value>", "Enable/disable the i18n/translations module.")
    .option("--module-configs <value>", "Enable/disable the dynamic-configs module.")
    .option("--module-gates <value>", "Enable/disable the feature-gates module.")
    .option("--module-experiments <value>", "Enable/disable the experiments module.")
    .option("--module-feedback <value>", "Enable/disable the feedback/ops module.")
    .option("--module-user <value>", "Enable/disable the user-management module.")
    .option("--module-events <value>", "Enable/disable the events module.")
    .option("--min-sample-size <value>", "Verdict power guard — minimum users per arm before a ship/hold verdict.")
    .option("--min-runtime-days <value>", "Minimum days an experiment must run before a verdict (peeking guard).")
    .option("--default-power <value>", "Target statistical power (1−β) feeding the realized-MDE calculation.")
    .option("--ci-confidence <value>", "Confidence level for the interval surfaced on results (any value in [0.5, 0.999], e.g. 0.90, 0.95, 0.975, 0.99).")
    .option("--default-allocation-pct <value>", "Default traffic allocation (basis points, 1000 = 10%) new experiments start with; overridable per experiment.")
    .option("--default-holdout <value>", "Default holdout carve-out (basis points) that seeds each new universe's holdout (0 = none).")
    .option("--default-winsorize-pct <value>", "Default winsorization percentile new metrics start with; overridable per metric.")
    .option("--default-mei <value>", "Default minimum effect of interest (relative, 0–1) new metrics start with; overridable per metric and per experiment. Null clears it.")
    .option("--cuped-baseline-days <value>", "CUPED baseline window — days of pre-experiment history, frozen at start.")
    .option("--cuped-min-overlap <value>", "CUPED selection-bias guard — min share of users with a baseline, else skip.")
    .option("--cuped-min-baseline-users <value>", "CUPED — minimum users with a baseline before it runs at all.")
    .option("--msprt-tau-mei-factor <value>", "mSPRT prior width — τ = minimum effect of interest × this factor.")
    .option("--msprt-tau-sd-factor <value>", "mSPRT fallback prior width — τ = this × control SD when no MEI is set.")
    .option("--srm-threshold <value>", "SRM chi-square p-value below which the run is called invalid.")
    .option("--error-autoclose-days <value>", "Days an `open` tracked error may go unseen before the nightly sweep auto-resolves it. `0` disables auto-close for this project.")
    .option("--error-ticket-min-occurrences <value>", "Occurrence count a tracked error must cross before an `error` ticket is auto-filed into the ops queue. Requires a paid plan — the request is rejected with 403 on a plan without the `ops_auto_error_issues` entitlement.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateProject({ client, path: { id: id }, body: clean({ name: str(opts.name), domain: str(opts.domain), slug: str(opts.slug), defaultEnv: str(opts.defaultEnv), timezone: str(opts.timezone), statMethod: str(opts.statMethod), sigThreshold: str(opts.sigThreshold), autoRollback: bool(opts.autoRollback), minSampleDays: num(opts.minSampleDays), moduleTranslations: bool(opts.moduleTranslations), moduleConfigs: bool(opts.moduleConfigs), moduleGates: bool(opts.moduleGates), moduleExperiments: bool(opts.moduleExperiments), moduleFeedback: bool(opts.moduleFeedback), moduleUser: bool(opts.moduleUser), moduleEvents: bool(opts.moduleEvents), minSampleSize: num(opts.minSampleSize), minRuntimeDays: num(opts.minRuntimeDays), defaultPower: num(opts.defaultPower), ciConfidence: num(opts.ciConfidence), defaultAllocationPct: num(opts.defaultAllocationPct), defaultHoldout: num(opts.defaultHoldout), defaultWinsorizePct: num(opts.defaultWinsorizePct), defaultMei: num(opts.defaultMei), cupedBaselineDays: num(opts.cupedBaselineDays), cupedMinOverlap: num(opts.cupedMinOverlap), cupedMinBaselineUsers: num(opts.cupedMinBaselineUsers), msprtTauMeiFactor: num(opts.msprtTauMeiFactor), msprtTauSdFactor: num(opts.msprtTauSdFactor), srmThreshold: num(opts.srmThreshold), errorAutocloseDays: num(opts.errorAutocloseDays), errorTicketMinOccurrences: num(opts.errorTicketMinOccurrences) }) }) });
    });
  g_tags.command("list")
    .description("List the project's tags")
    .option("--q <value>", "Case-insensitive substring filter on the tag name. Omit to return every tag.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listTags({ client, query: clean({ q: str(opts.q) }), body: json(opts.data) as never }) });
    });
  g_tags.command("get")
    .description("Read an item's tags")
    .argument("<entityType>", "The kind of item — `ops`, `flag`, `config`, `killswitch`, `metric`, `error`, `alert_rule`, or `experiment`.")
    .argument("<entityId>", "The item's handle — an ops item's number (e.g. `7`) or id; a flag/config/killswitch/metric/alert rule/experiment's name or id; a tracked error's id.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (entityType, entityId, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getEntityTags({ client, path: { entityType: entityType, entityId: entityId }, body: json(opts.data) as never }) });
    });
  g_tags.command("set")
    .description("Replace an item's tags")
    .argument("<entityType>", "The kind of item — `ops`, `flag`, `config`, `killswitch`, `metric`, `error`, `alert_rule`, or `experiment`.")
    .argument("<entityId>", "The item's handle — an ops item's number (e.g. `7`) or id; a flag/config/killswitch/metric/alert rule/experiment's name or id; a tracked error's id.")
    .option("--tags <value>", "The complete tag set the item should carry — tags not listed are detached. Names are get-or-created (a new name mints a project tag), deduped case-insensitively; `[]` clears every tag.")
    .action(async (entityType, entityId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.setEntityTags({ client, path: { entityType: entityType, entityId: entityId }, body: clean({ tags: list(opts.tags) }) }) });
    });
  g_tags.command("update")
    .description("Add or remove tags on an item")
    .argument("<entityType>", "The kind of item — `ops`, `flag`, `config`, `killswitch`, `metric`, `error`, `alert_rule`, or `experiment`.")
    .argument("<entityId>", "The item's handle — an ops item's number (e.g. `7`) or id; a flag/config/killswitch/metric/alert rule/experiment's name or id; a tracked error's id.")
    .option("--add <value>", "Tag names to attach (get-or-created by name, case-insensitive). Already-attached names are a no-op.")
    .option("--remove <value>", "Tag names to detach (case-insensitive). Names the item doesn't carry are a no-op. A name in both lists is removed.")
    .action(async (entityType, entityId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateEntityTags({ client, path: { entityType: entityType, entityId: entityId }, body: clean({ add: list(opts.add), remove: list(opts.remove) }) }) });
    });
  g_trails.command("list")
    .description("List trails")
    .option("--view <value>", "`table` answers the dashboard table read (`f`, `sort`, `cursor`, `limit`, `section_counts`, `grouped`). Omitted, `f` and `sort` are still honoured and the envelope is `{ data, next_cursor }`.")
    .option("--scope <value>", "A dashboard tab: `mine` (owned by the caller), `reviewing`, `ready`, `releasing`, `shipped`, `closed`, or `all` (the default, no narrowing).")
    .option("--phase <value>", "Narrow to one phase.")
    .option("--type <value>", "Narrow to one trail type.")
    .option("--health <value>", "Narrow to one health (the snapshot's effective health, set or derived).")
    .option("--owner <value>", "Narrow to trails owned by one person OR one agent — a `users.id`, email or display name, or a connector id, display name or handle. Case-insensitive exact match.")
    .option("--q <value>", "Case-insensitive substring filter across the trail's title and body.")
    .option("--merged-since <value>", "ISO-8601 timestamp. Narrow to trails with a change merged at or after it.")
    .option("--touches <value>", "A file path (or path prefix) a merged change changed, or a resource key the trail links. Narrow to trails that touch it.")
    .option("--f <value>", "The table's filter conditions: a JSON array of `{ \"f\", \"o\", \"v\" }` objects, ANDed. See the operation description for the fields.")
    .option("--sort <value>", "A column id, `-` prefixed for descending (`-updated`). An unknown column is a `400`.")
    .option("--cursor <value>", "Opaque cursor returned in the previous page's `next_cursor`. Omit for the first page.")
    .option("--limit <value>", "Page size (1–200). A page shorter than `limit` is the last one.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listTrails({ client, query: clean({ view: str(opts.view), scope: str(opts.scope), phase: str(opts.phase), type: str(opts.type), health: str(opts.health), owner: str(opts.owner), q: str(opts.q), mergedSince: str(opts.mergedSince), touches: str(opts.touches), f: str(opts.f), sort: str(opts.sort), cursor: str(opts.cursor), limit: num(opts.limit) }), body: json(opts.data) as never }) });
    });
  g_trails.command("create")
    .description("Create a trail")
    .argument("<title>", "One-line statement of the intent.")
    .option("--body <value>", "The intent in markdown — the outcome and the acceptance criteria.")
    .option("--type <value>", "What a trail is shipping. A `feature` trail is held to the rollback and measured release gates.")
    .option("--priority <value>", "Initial triage priority, or `null`.")
    .option("--owner-id <value>", "The `users.id` of the person to own the trail, or `null`.")
    .option("--owner-connector-id <value>", "The agent connector to own the trail, or `null`.")
    .option("--repos <value>", "Repos (`owner/repo`) the trail may open changes in.")
    .option("--origin-item <value>", "Ship this: a queue item (number or id) to create the trail from. Its description seeds `body` when that is omitted, and it becomes the trail's first item with source `origin`.")
    .option("--start-date <value>", "The calendar day work starts (`YYYY-MM-DD`), or `null`.")
    .option("--target-date <value>", "The calendar day the trail is meant to ship by (`YYYY-MM-DD`), or `null`.")
    .option("--health <value>", "A health a person sets, or `null` (the default) to have it derived.")
    .option("--goal <value>", "The metric the trail is meant to move, or `null` for none.")
    .option("--intake <value>", "What the creation dialog already decided — each field is a plan question answered in advance. The plan run asks only what is left out. Omitted entirely, the plan asks everything (\"let the plan ask me\").")
    .option("--autopilot <value>", "Turn a trail's autopilot on or off, and set the limits it acts inside. Turning it ON needs the `autopilot` capability (admins have it) and a person's identity — a dashboard session or a signed-in CLI, never an ops key, an admin key or MCP — and makes that person the accountable approver. Turning it off is open to the trail's owner, whoever authorized it, and admins.")
    .action(async (title, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createTrail({ client, body: clean({ title: title, body: str(opts.body), type: str(opts.type), priority: strOrNull(opts.priority), ownerId: strOrNull(opts.ownerId), ownerConnectorId: strOrNull(opts.ownerConnectorId), repos: json(opts.repos), originItem: str(opts.originItem), startDate: strOrNull(opts.startDate), targetDate: strOrNull(opts.targetDate), health: strOrNull(opts.health), goal: json(opts.goal), intake: json(opts.intake), autopilot: json(opts.autopilot) }) }) });
    });
  g_trails.command("get")
    .description("Show a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--files <value>", "Include each merged change's full `changedFiles` list. Omitted, `changedFiles` is `null`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getTrail({ client, path: { handle: handle }, query: clean({ files: bool(opts.files) }), body: json(opts.data) as never }) });
    });
  g_trails.command("update")
    .description("Change a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--title <value>", "")
    .option("--body <value>", "")
    .option("--type <value>", "What a trail is shipping. A `feature` trail is held to the rollback and measured release gates.")
    .option("--priority <value>", "Triage priority; `null` clears it.")
    .option("--owner-id <value>", "The `users.id` of the person owner; `null` unassigns.")
    .option("--owner-connector-id <value>", "The agent connector owner; `null` unassigns.")
    .option("--repos <value>", "Replaces the trail's repo scope.")
    .option("--start-date <value>", "The calendar day work starts (`YYYY-MM-DD`); `null` clears it.")
    .option("--target-date <value>", "The calendar day the trail is meant to ship by (`YYYY-MM-DD`); `null` clears it.")
    .option("--health <value>", "Set the health by hand; `null` goes back to the derived health.")
    .option("--goal <value>", "Replaces the trail's goal; `null` clears it.")
    .option("--autopilot <value>", "Turn a trail's autopilot on or off, and set the limits it acts inside. Turning it ON needs the `autopilot` capability (admins have it) and a person's identity — a dashboard session or a signed-in CLI, never an ops key, an admin key or MCP — and makes that person the accountable approver. Turning it off is open to the trail's owner, whoever authorized it, and admins.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateTrail({ client, path: { handle: handle }, body: clean({ title: str(opts.title), body: str(opts.body), type: str(opts.type), priority: strOrNull(opts.priority), ownerId: strOrNull(opts.ownerId), ownerConnectorId: strOrNull(opts.ownerConnectorId), repos: json(opts.repos), startDate: strOrNull(opts.startDate), targetDate: strOrNull(opts.targetDate), health: strOrNull(opts.health), goal: json(opts.goal), autopilot: json(opts.autopilot) }) }) });
    });
  g_trails.command("close")
    .description("Close a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--reason <value>", "Why the trail is being closed, e.g. `abandoned` or `superseded by T-14`.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.closeTrail({ client, path: { handle: handle }, body: clean({ reason: str(opts.reason) }) }) });
    });
  g_trails.command("reopen")
    .description("Reopen a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.reopenTrail({ client, path: { handle: handle }, body: json(opts.data) as never }) });
    });
  g_trails.command("link-pr")
    .description("Link a pull request to a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<prUrl>", "The pull request's URL.")
    .option("--item <value>", "The queue item whose run opened the PR (number or id), when there is one. Omitted, the change belongs to the trail itself.")
    .action(async (handle, prUrl, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.linkTrailPr({ client, path: { handle: handle }, body: clean({ prUrl: prUrl, item: str(opts.item) }) }) });
    });
  g_trails.command("unlink-pr")
    .description("Unlink a pull request from a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--pr-url <value>", "The pull request's URL.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.unlinkTrailPr({ client, path: { handle: handle }, query: clean({ prUrl: str(opts.prUrl) }), body: json(opts.data) as never }) });
    });
  g_trails.command("start")
    .description("Start an agent on a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--agent <value>", "Which coding agent to fire — `claude`, `cursor` or `copilot`. Omitted, the project's coding-agent trigger.")
    .option("--connector-id <value>", "A specific trigger connector to fire. Overrides `agent`.")
    .option("--kind <value>", "Which run to fire. Omitted, the server picks — `plan` while the trail has no approved plan, else `build`. Asking for `build` before the plan is approved is refused with `409`, and so is asking for `plan` once one is approved: edit the plan, or fire `replan`. `replan` is allowed only once a plan is approved: a read-only run that re-reads the goal metric, the items' outcomes and project memory and submits the next revision, which waits as `drafted` for approval.")
    .option("--prompt <value>", "Extra instructions appended to the trail prompt.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.startTrailRun({ client, path: { handle: handle }, body: clean({ agent: str(opts.agent), connectorId: str(opts.connectorId), kind: str(opts.kind), prompt: str(opts.prompt) }) }) });
    });
  g_trails.command("submit-plan")
    .description("Submit a trail's plan")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--plan <value>", "The plan in markdown — the approach, the files and repos it touches, the order of the work, how each acceptance criterion is met, and the risks.")
    .option("--release <value>", "How the trail ships. The person answers this while the plan is made; the build run creates exactly the resources listed (none for `straight_to_main`), and the Plan gate checks they exist.")
    .option("--breakdown <value>", "The milestones and items a plan breaks the trail into. Nothing is filed while the plan is a draft; approving creates the milestones and files the items. `workKind` defaults to `code`.")
    .option("--marketing <value>", "The plan's marketing strategy — tracked, never executed. Every channel is also a breakdown item of the same title with `workKind` `marketing`, so it has an owner, a status and a place on the timeline.")
    .option("--sources <value>", "What the plan rests on in project memory (`ops memory search`) and earlier tickets and trails, each with what it settled.")
    .option("--summary <value>", "For a replan, what changed since the last approved revision. Recorded on the revision.")
    .option("--goal <value>", "The metric the plan says will judge the trail, with its baseline and target — sent when the intent is an outcome and the trail has no goal yet. It becomes the trail's goal only while the trail has none (a goal a person set is never replaced), and its metric must already exist; leave `metric` out when a tracking item creates it.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.submitTrailPlan({ client, path: { handle: handle }, body: clean({ plan: str(opts.plan), release: json(opts.release), breakdown: json(opts.breakdown), marketing: json(opts.marketing), sources: json(opts.sources), summary: str(opts.summary), goal: json(opts.goal) }) }) });
    });
  g_trails.command("update-plan")
    .description("Edit a trail's plan")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--plan <value>", "The plan in markdown.")
    .option("--release <value>", "How the trail ships. The person answers this while the plan is made; the build run creates exactly the resources listed (none for `straight_to_main`), and the Plan gate checks they exist.")
    .option("--breakdown <value>", "The milestones and items a plan breaks the trail into. Nothing is filed while the plan is a draft; approving creates the milestones and files the items. `workKind` defaults to `code`.")
    .option("--marketing <value>", "The plan's marketing strategy — tracked, never executed. Every channel is also a breakdown item of the same title with `workKind` `marketing`, so it has an owner, a status and a place on the timeline.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateTrailPlan({ client, path: { handle: handle }, body: clean({ plan: str(opts.plan), release: json(opts.release), breakdown: json(opts.breakdown), marketing: json(opts.marketing) }) }) });
    });
  g_trails.command("approve-plan")
    .description("Approve a trail's plan")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--start-build <value>", "Also fire the build run once the plan is approved. Without it, approving only records the sign-off. When no coding agent is connected the request is refused with `409` before anything is approved.")
    .option("--agent <value>", "Which coding agent builds, with `startBuild`. Omitted, the project's coding-agent trigger.")
    .option("--connector-id <value>", "A specific trigger connector to build with, with `startBuild`. Overrides `agent`.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.approveTrailPlan({ client, path: { handle: handle }, body: clean({ startBuild: bool(opts.startBuild), agent: str(opts.agent), connectorId: str(opts.connectorId) }) }) });
    });
  g_trails.command("plan-revisions")
    .description("List a trail's plan revisions")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listTrailPlanRevisions({ client, path: { handle: handle }, body: json(opts.data) as never }) });
    });
  g_trails.command("timeline")
    .description("Read a trail's timeline")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--before <value>", "ISO-8601 time; only events strictly before it (the `next` of the previous page).")
    .option("--limit <value>", "Most events to return (1-200). Defaults to 50.")
    .option("--decisions <value>", "Only the decisions.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getTrailTimeline({ client, path: { handle: handle }, query: clean({ before: str(opts.before), limit: num(opts.limit), decisions: bool(opts.decisions) }), body: json(opts.data) as never }) });
    });
  g_trails.command("release-facts")
    .description("Read a trail's release facts")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--proxy <value>", "What to read the traffic from — `metric:<key>`, `event:<name>` or `flag:<key>`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getTrailReleaseFacts({ client, path: { handle: handle }, query: clean({ proxy: str(opts.proxy) }), body: json(opts.data) as never }) });
    });
  g_trails.command("pause-rollout")
    .description("Pause a trail's rollout")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--reason <value>", "Why — shown on the release timeline.")
    .option("--resource <value>", "The flag to pause — its trail-resource id (`TrailResource.id`) or its key. Omitted, every flag on the trail is paused.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.pauseTrailRollout({ client, path: { handle: handle }, body: clean({ reason: str(opts.reason), resource: str(opts.resource) }) }) });
    });
  g_trails.command("resume-rollout")
    .description("Resume a trail's rollout")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--reason <value>", "Why — shown on the release timeline.")
    .option("--resource <value>", "The flag to resume — its trail-resource id (`TrailResource.id`) or its key. Omitted, every paused flag on the trail is resumed.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.resumeTrailRollout({ client, path: { handle: handle }, body: clean({ reason: str(opts.reason), resource: str(opts.resource) }) }) });
    });
  g_trails.command("pause-autopilot")
    .description("Pause a trail's autopilot")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--reason <value>", "Why — shown on the timeline and to the owner.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.pauseTrailAutopilot({ client, path: { handle: handle }, body: clean({ reason: str(opts.reason) }) }) });
    });
  g_trails.command("resume-autopilot")
    .description("Resume a trail's autopilot")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--reason <value>", "Why — shown on the timeline.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.resumeTrailAutopilot({ client, path: { handle: handle }, body: clean({ reason: str(opts.reason) }) }) });
    });
  g_trails.command("review")
    .description("Run the review agents")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--pr-url <value>", "The change to review. Omitted, the trail's primary change.")
    .option("--agent-keys <value>", "Which review agents to run. Omitted, every enabled one.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.requestTrailReview({ client, path: { handle: handle }, body: clean({ prUrl: str(opts.prUrl), agentKeys: list(opts.agentKeys) }) }) });
    });
  g_trails.command("submit-eval")
    .description("Submit a review agent's eval")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--agent-key <value>", "The review agent's key (from `ops review-agents list`).")
    .option("--value <value>", "0–100 for a score agent; 1 (yes) or 0 (no) for a boolean one.")
    .option("--rationale <value>", "One or two sentences on the evidence behind the value.")
    .option("--findings <value>", "Issues to fix, each with a severity, and a file and line when there is one.")
    .option("--pr-url <value>", "The change reviewed. Omitted, the trail's primary change.")
    .option("--head-sha <value>", "The commit reviewed. Omitted, the change's latest push. A sha that is not the latest push is recorded against that push, as history.")
    .option("--agent <value>", "Your agent type, when you are the review agent.")
    .option("--session-id <value>", "Your session id, so the eval can deep-link to the review run.")
    .option("--resources <value>", "Product resources the reviewed diff uses (`getFlag(\"x\")`, `getExperiment(\"y\")`, `t(\"key\")`). They are linked to the trail as detected. A key that does not exist yet becomes a finding.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.submitTrailEval({ client, path: { handle: handle }, body: clean({ agentKey: str(opts.agentKey), value: num(opts.value), rationale: str(opts.rationale), findings: json(opts.findings), prUrl: str(opts.prUrl), headSha: str(opts.headSha), agent: str(opts.agent), sessionId: str(opts.sessionId), resources: json(opts.resources) }) }) });
    });
  g_trails.command("update-finding")
    .description("Resolve or dismiss a finding")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<findingId>", "The finding id.")
    .option("--status <value>", "A finding stays `open` until it is `resolved` (fixed) or `dismissed` (not a problem). A finding raised on an earlier push is reported `stale` but stays open until somebody decides.")
    .option("--reason <value>", "Why — the fixing commit, or why it is not a problem.")
    .option("--agent <value>", "Your agent type, when an agent is resolving the finding.")
    .action(async (handle, findingId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateTrailFinding({ client, path: { handle: handle, findingId: findingId }, body: clean({ status: str(opts.status), reason: str(opts.reason), agent: str(opts.agent) }) }) });
    });
  g_trails.command("promote-finding")
    .description("Promote a finding to a queue item")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<findingId>", "The finding id.")
    .option("--type <value>", "What to file the finding as. Defaults to `bug`.")
    .option("--reason <value>", "Why the finding is out of scope for this trail. Recorded on the finding.")
    .option("--title <value>", "A title for the new item. Defaults to the finding's title.")
    .action(async (handle, findingId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.promoteTrailFinding({ client, path: { handle: handle, findingId: findingId }, body: clean({ type: str(opts.type), reason: str(opts.reason), title: str(opts.title) }) }) });
    });
  g_trails.command("approve")
    .description("Approve a change")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--pr-url <value>", "The change to approve. Omitted, the trail's primary change.")
    .option("--body <value>", "An optional review note.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.approveTrail({ client, path: { handle: handle }, body: clean({ prUrl: str(opts.prUrl), body: str(opts.body) }) }) });
    });
  g_trails.command("merge")
    .description("Merge a change")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--pr-url <value>", "The change to merge. Omitted, the trail's primary change.")
    .option("--method <value>", "GitHub merge method. Defaults to `squash`.")
    .option("--bypass <value>", "Merge although a blocking gate has not passed. Needs the bypass capability, and is recorded on the trail with `reason`.")
    .option("--reason <value>", "Why the gates were bypassed. Required with `bypass`.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.mergeTrail({ client, path: { handle: handle }, body: clean({ prUrl: str(opts.prUrl), method: str(opts.method), bypass: bool(opts.bypass), reason: str(opts.reason) }) }) });
    });
  g_trails.command("attribute")
    .description("Attribute an item to a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<item>", "The error, alert or bug to attribute (number or id).")
    .option("--confidence <value>", "How sure an attribution is. `high` and `medium` attach the item to the trail; `low` records a suspect for a person to confirm or reject.")
    .option("--evidence <value>", "Concrete evidence: a stack frame in a changed file, the failing call touching a resource of the trail, or a guard metric of the trail.")
    .action(async (handle, item, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.attributeTrail({ client, path: { handle: handle }, body: clean({ item: item, confidence: str(opts.confidence), evidence: str(opts.evidence) }) }) });
    });
  g_trails.command("confirm-suspect")
    .description("Confirm a suspected regression")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<suspectId>", "The suspect id (from `trails get`).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, suspectId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.confirmTrailSuspect({ client, path: { handle: handle, suspectId: suspectId }, body: json(opts.data) as never }) });
    });
  g_trails.command("reject-suspect")
    .description("Reject a suspected regression")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<suspectId>", "The suspect id (from `trails get`).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, suspectId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.rejectTrailSuspect({ client, path: { handle: handle, suspectId: suspectId }, body: json(opts.data) as never }) });
    });
  g_metrics_events.command("list")
    .description("List events")
    .option("--q <value>", "Case-insensitive substring filter across the resource's human-readable text columns (e.g. `name`, `title`, `description`). OR-matched across those columns; omit to return everything.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listEvents({ client, query: clean({ q: str(opts.q) }), body: json(opts.data) as never }) });
    });
  g_metrics_events.command("create")
    .description("Register an event")
    .argument("<name>", "Event name. Starts with a letter, digit, or `_`; letters, digits, `_`, `-`, `.`; max 50 characters. The cap is the Analytics Engine index budget — 96 bytes total, less a 36-byte project UUID and a separator — and the API has always enforced 50 while this spec advertised 128. The charset is ASCII, so characters and bytes are the same count. Immutable after create — this is the handle metric queries reference.")
    .option("--folder <value>", "Optional folder name grouping items in the dashboard. Alphanumeric, `_` or `-` (no `/`). Part of the SDK lookup key (`<folder>/<name>`).")
    .option("--description <value>", "Optional human-readable description of the event.")
    .option("--properties <value>", "Typed properties declared on the event. Defaults to an empty list.")
    .action(async (name, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createEvent({ client, body: clean({ name: name, folder: strOrNull(opts.folder), description: str(opts.description), properties: json(opts.properties) }) }) });
    });
  g_metrics_events.command("get")
    .description("Get an event")
    .argument("<id>", "Stable opaque event id (`evt_…`) or the event's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getEvent({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_metrics_events.command("update")
    .description("Update an event")
    .argument("<id>", "Stable opaque event id (`evt_…`) or the event's `name`.")
    .option("--folder <value>", "Optional folder name grouping items in the dashboard. Alphanumeric, `_` or `-` (no `/`). Part of the SDK lookup key (`<folder>/<name>`).")
    .option("--description <value>", "New description for the event.")
    .option("--properties <value>", "Replaces the full property set (no merge). Omit to leave properties unchanged.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateEvent({ client, path: { id: id }, body: clean({ folder: strOrNull(opts.folder), description: str(opts.description), properties: json(opts.properties) }) }) });
    });
  g_metrics_events.command("archive")
    .description("Archive an event")
    .argument("<id>", "Stable opaque event id (`evt_…`) or the event's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.deleteEvent({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_metrics_events.command("approve")
    .description("Approve a pending event")
    .argument("<id>", "Stable opaque event id (`evt_…`) or the event's `name`.")
    .option("--folder <value>", "Optional folder name grouping items in the dashboard. Alphanumeric, `_` or `-` (no `/`). Part of the SDK lookup key (`<folder>/<name>`).")
    .option("--description <value>", "New description for the event.")
    .option("--properties <value>", "Replaces the full property set (no merge). Omit to leave properties unchanged.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.approveEvent({ client, path: { id: id }, body: clean({ folder: strOrNull(opts.folder), description: str(opts.description), properties: json(opts.properties) }) }) });
    });
  g_ops_activity.command("list")
    .description("List queue activity")
    .option("--item <value>", "Narrow to one item — its per-project number (e.g. `7`) or full id. Omit for the whole project.")
    .option("--field <value>", "Narrow to one kind of change.")
    .option("--since <value>", "Only entries strictly after this ISO-8601 instant.")
    .option("--until <value>", "Only entries strictly before this ISO-8601 instant.")
    .option("--limit <value>", "Maximum entries to return (1-200). Defaults to 100.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listOpsActivity({ client, query: clean({ item: str(opts.item), field: str(opts.field), since: str(opts.since), until: str(opts.until), limit: num(opts.limit) }), body: json(opts.data) as never }) });
    });
  g_ops_agents.command("list")
    .description("List connected AI agents")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listOpsAgents({ client, body: json(opts.data) as never }) });
    });
  g_ops_alerts.command("channels")
    .description("List Slack channels")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listSlackChannels({ client, body: json(opts.data) as never }) });
    });
  g_ops_alerts.command("list")
    .description("List alert rules")
    .option("--q <value>", "Case-insensitive substring filter across the resource's human-readable text columns (e.g. `name`, `title`, `description`). OR-matched across those columns; omit to return everything.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listAlertRules({ client, query: clean({ q: str(opts.q) }), body: json(opts.data) as never }) });
    });
  g_ops_alerts.command("create")
    .description("Create an alert rule")
    .option("--name <value>", "Human label for the rule, shown on the alert and the rules list.")
    .option("--metric-id <value>", "Id of the metric to evaluate.")
    .option("--kind <value>", "What the rule watches for. `normal` compares the metric's own value — against `threshold` via `comparator`, or against the [`rangeMin`, `rangeMax`] corridor it must stay inside. `anomaly` compares it against its own seasonal baseline in sigmas: the same fit a chart draws as the band, so a point outside the drawn band is exactly a breaching bucket, and one metric can back rules at several sigmas. `outliers` compares each `by()` group against its peers in the same bucket and is refused on a metric with no grouping.")
    .option("--comparator <value>", "How the metric value is compared to the threshold. Read only by a `normal` rule with no range set.")
    .option("--threshold <value>", "Threshold the metric value is compared against. Required for a `normal` rule unless a range is given; ignored by every other kind.")
    .option("--range-min <value>", "Lower edge of the corridor the metric must stay inside. Setting either bound switches a `normal` rule off `comparator`/`threshold` and onto the range, which breaches on LEAVING it in either direction. One bound alone is a one-sided range.")
    .option("--range-max <value>", "Upper edge of the corridor the metric must stay inside.")
    .option("--sigma <value>", "How far from normal is too far, for `anomaly` and `outliers`, in sigma-equivalents. Omit (or `null`) for 3, which is also the half-width of the band a chart draws — so an unconfigured rule fires exactly where the picture says it would.")
    .option("--direction <value>", "Which side of the baseline an `anomaly` or `outliers` rule watches. Omit (or `null`) for either, which is what \"is this unusual\" means; name a side for a metric that is only bad in one direction.")
    .option("--sustained <value>", "Judge the window by ACCUMULATED departure instead of bucket by bucket. The ordinary check asks every bucket to be past `sigma`, which a slow regression never manages: a metric running 1.5σ worse than normal since Tuesday puts no single bucket past 3σ and pages nobody. A sustained rule adds up each bucket's excess over half a sigma and fires once the total passes twice `sigma` — four buckets at 2σ do it, a lone 3σ spike does not. `anomaly` and `outliers` only, and refused alongside `requiredBuckets`: the accumulated bar IS the evidence bar, and a second one counted in buckets would silently override it.")
    .option("--window-hours <value>", "Lookback window (hours) the metric is aggregated over. 1–720.")
    .option("--bucket-minutes <value>", "Width of the buckets the window is split into, in minutes. Omit (or `null`) to divide the window into 12 equal buckets. The rule is judged per bucket, so this is the resolution at which \"sustained\" is measured — a short bucket asks the condition to hold through finer detail.")
    .option("--required-buckets <value>", "How many buckets must breach before the rule fires. Omit (or `null`) to require every bucket that had data. Buckets with nothing in them are excluded before this is counted, so on a sparse metric `null` can mean a single bucket — set this to 2 or more where one lone sample must never page.")
    .option("--warn-threshold <value>", "The milder bound — a second level, in the same unit the kind judges in, that raises a quieter alert before the firing level is reached. Must be strictly milder than the level the rule fires at, or it could never fire on its own. Refused on a range rule and on a `sustained` one: neither condition is a single number, so there is nothing to substitute.")
    .option("--recovery-threshold <value>", "What the metric must get back to before a live alert closes. Without it a metric sitting on its threshold pages and clears once per tick. Must be on the safe side of the firing level, or equal to it. Omit (or `null`) for no hysteresis.")
    .option("--group-alerts <value>", "Fire one alert per `by()` group instead of one for the whole metric. The firing key becomes (rule, group), so each group raises, dedupes and recovers on its own. Refused on a metric with no `by()`, and on `no_data` — a group that went silent has no rows left to be missing from.")
    .option("--max-groups <value>", "How many groups this rule may alert on at once. Omit (or `null`) for 10. Past the cap the worst groups fire and the count of the rest is stated on each ticket — a group set is customer data, and an uncapped rule on `by(user_id)` would file a ticket per user.")
    .option("--no-data-minutes <value>", "For a `no_data` rule: how long the silence must last. Omit (or `null`) for 15 minutes. Five is the floor — below it, ordinary ingest lag empties the trailing bucket and reads as an outage.")
    .option("--delay-minutes <value>", "Hold the evaluated window back this far behind live, on top of the reader's own settle grace. For a metric assembled from a source that lands in batches, whose trailing buckets are legitimately incomplete for longer than the grace covers.")
    .option("--auto-resolve-minutes <value>", "Close a live instance that has gone this long without a fresh verdict. A rule that cannot reach a verdict deliberately leaves its alert alone, which is right for a tick and wrong for a week. Never closes an instance that is currently breaching. Omit (or `null`) to never auto-resolve.")
    .option("--composite <value>", "What a `composite` rule is a boolean over. `rules` are sibling alert-rule ids in the same project and `op` is how their states combine. A child's state is what the current pass concluded about it, falling back to whether it has an open instance — so a composite still means something on a tick where a child could not be evaluated, which is exactly the tick a \"two of these are broken at once\" rule is for. One level deep: a child may not itself be composite.")
    .option("--severity <value>", "Severity of the raised alert. A `warnThreshold` breach opens one step quieter than this.")
    .option("--enabled <value>", "Whether the rule is evaluated by the cron.")
    .option("--notify <value>", "Delivery target for a rule's alert; `null` = use the project default. The `NotificationTarget` shape plus the in-app switch.")
    .action(async (opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createAlertRule({ client, body: clean({ name: str(opts.name), metricId: str(opts.metricId), kind: str(opts.kind), comparator: str(opts.comparator), threshold: num(opts.threshold), rangeMin: num(opts.rangeMin), rangeMax: num(opts.rangeMax), sigma: num(opts.sigma), direction: strOrNull(opts.direction), sustained: bool(opts.sustained), windowHours: num(opts.windowHours), bucketMinutes: num(opts.bucketMinutes), requiredBuckets: num(opts.requiredBuckets), warnThreshold: num(opts.warnThreshold), recoveryThreshold: num(opts.recoveryThreshold), groupAlerts: bool(opts.groupAlerts), maxGroups: num(opts.maxGroups), noDataMinutes: num(opts.noDataMinutes), delayMinutes: num(opts.delayMinutes), autoResolveMinutes: num(opts.autoResolveMinutes), composite: json(opts.composite), severity: str(opts.severity), enabled: bool(opts.enabled), notify: json(opts.notify) }) }) });
    });
  g_ops_alerts.command("update")
    .description("Update an alert rule")
    .argument("<id>", "Stable opaque alert-rule id (`ar_…`) or the rule's `name`.")
    .option("--name <value>", "")
    .option("--kind <value>", "")
    .option("--comparator <value>", "")
    .option("--threshold <value>", "")
    .option("--range-min <value>", "Lower edge of the corridor; `null` drops it, returning the rule to comparator and threshold when both bounds are gone.")
    .option("--range-max <value>", "Upper edge of the corridor; `null` drops it.")
    .option("--sigma <value>", "Sigmas an `anomaly` or `outliers` rule fires at; `null` restores the default of 3.")
    .option("--direction <value>", "Which side an `anomaly` or `outliers` rule watches; `null` restores either.")
    .option("--sustained <value>", "Judge the window by accumulated departure rather than bucket by bucket. `anomaly` and `outliers` only; refused alongside `requiredBuckets`.")
    .option("--warn-threshold <value>", "The milder bound; `null` drops the warning level, leaving the rule with one.")
    .option("--recovery-threshold <value>", "What the metric must get back to before a live alert closes; `null` drops the hysteresis.")
    .option("--group-alerts <value>", "Fire one alert per `by()` group. Refused on a metric with no grouping.")
    .option("--max-groups <value>", "How many groups may alert at once; `null` restores the default of 10.")
    .option("--no-data-minutes <value>", "How long a `no_data` rule's silence must last; `null` restores 15 minutes.")
    .option("--delay-minutes <value>", "How far behind live the window is held; `null` drops the delay.")
    .option("--auto-resolve-minutes <value>", "Close a stale live instance after this long; `null` never auto-resolves.")
    .option("--composite <value>", "What a `composite` rule is a boolean over. `rules` are sibling alert-rule ids in the same project and `op` is how their states combine. A child's state is what the current pass concluded about it, falling back to whether it has an open instance — so a composite still means something on a tick where a child could not be evaluated, which is exactly the tick a \"two of these are broken at once\" rule is for. One level deep: a child may not itself be composite.")
    .option("--window-hours <value>", "")
    .option("--bucket-minutes <value>", "Bucket width in minutes; `null` restores the default 12 buckets per window.")
    .option("--required-buckets <value>", "Buckets that must breach to fire; `null` restores \"every bucket that had data\".")
    .option("--severity <value>", "")
    .option("--enabled <value>", "")
    .option("--notify <value>", "Delivery target for a rule's alert; `null` = use the project default. The `NotificationTarget` shape plus the in-app switch.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateAlertRule({ client, path: { id: id }, body: clean({ name: str(opts.name), kind: str(opts.kind), comparator: str(opts.comparator), threshold: num(opts.threshold), rangeMin: num(opts.rangeMin), rangeMax: num(opts.rangeMax), sigma: num(opts.sigma), direction: strOrNull(opts.direction), sustained: bool(opts.sustained), warnThreshold: num(opts.warnThreshold), recoveryThreshold: num(opts.recoveryThreshold), groupAlerts: bool(opts.groupAlerts), maxGroups: num(opts.maxGroups), noDataMinutes: num(opts.noDataMinutes), delayMinutes: num(opts.delayMinutes), autoResolveMinutes: num(opts.autoResolveMinutes), composite: json(opts.composite), windowHours: num(opts.windowHours), bucketMinutes: num(opts.bucketMinutes), requiredBuckets: num(opts.requiredBuckets), severity: str(opts.severity), enabled: bool(opts.enabled), notify: json(opts.notify) }) }) });
    });
  g_ops_alerts.command("archive")
    .description("Delete an alert rule")
    .argument("<id>", "Stable opaque alert-rule id (`ar_…`) or the rule's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.deleteAlertRule({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_ops_attachments.command("create")
    .description("Attach a screenshot to an item")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--content-base64 <value>", "The file bytes, base64-encoded (a bare string or a `data:<mime>;base64,` URI). Pass this or `url`, not both.")
    .option("--url <value>", "A public https URL for the server to fetch the file from (no IP literals or internal hosts; max 25 MiB). Pass this or `contentBase64`, not both.")
    .option("--filename <value>", "File name, e.g. `checkout-overflow.png`. Defaults to the last segment of `url`, else `file`.")
    .option("--mime-type <value>", "Media type, e.g. `image/png`. Defaults from the data URI, the fetched response, or the filename extension.")
    .option("--kind <value>", "Attachment kind. Defaults from the media type (image → screenshot, video → recording, else file). Ignored by the comment-media upload.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createOpsAttachment({ client, path: { handle: handle }, body: clean({ contentBase64: str(opts.contentBase64), url: str(opts.url), filename: str(opts.filename), mimeType: str(opts.mimeType), kind: str(opts.kind) }) }) });
    });
  g_ops_brain.command("status")
    .description("Brain status and seeding guide")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getBrainStatus({ client, body: json(opts.data) as never }) });
    });
  g_ops_brain.command("search")
    .description("Search the project brain")
    .argument("<q>", "")
    .option("--q <value>", "Free-text query, e.g. `checkout retry`.")
    .option("--type <value>", "Only notes of this type.")
    .option("--limit <value>", "Maximum notes to return (1-100). Defaults to 20.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (q, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.searchBrainNotes({ client, query: clean({ q: str(opts.q), type: str(opts.type), limit: num(opts.limit) }), body: json(opts.data) as never }) });
    });
  g_ops_brain.command("get")
    .description("Read one brain note")
    .argument("<slug>", "")
    .option("--slug <value>", "The note's slug: `flag/checkout`, `item/42`, `file/apps/web/src/a.ts`, `checkout-retry-policy`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (slug, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getBrainNote({ client, query: clean({ slug: str(opts.slug) }), body: json(opts.data) as never }) });
    });
  g_ops_brain.command("coverage")
    .description("Check how complete the brain is on a topic")
    .option("--topic <value>", "The subject to check, e.g. `checkout retries`. Pass this or `slug`; with neither, the whole brain is checked (its newest 300 notes).")
    .option("--slug <value>", "Check a note and its neighbourhood instead of a search.")
    .option("--depth <value>", "Hops around the matches to include (0-2). Defaults to 1.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getBrainCoverage({ client, query: clean({ topic: str(opts.topic), slug: str(opts.slug), depth: num(opts.depth) }), body: json(opts.data) as never }) });
    });
  g_ops_brain.command("graph")
    .description("Read a neighbourhood of the brain")
    .option("--slug <value>", "The note to start from.")
    .option("--depth <value>", "Hops to follow (1-4). Defaults to 2.")
    .option("--limit <value>", "Maximum notes (1-300). Defaults to 100.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getBrainGraph({ client, query: clean({ slug: str(opts.slug), depth: num(opts.depth), limit: num(opts.limit) }), body: json(opts.data) as never }) });
    });
  g_ops_brain.command("sources")
    .description("List what the brain read")
    .option("--limit <value>", "Maximum sources (1-200). Defaults to 50.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listBrainSources({ client, query: clean({ limit: num(opts.limit) }), body: json(opts.data) as never }) });
    });
  g_ops_brain.command("ingest")
    .description("Teach the brain")
    .option("--notes <value>", "One to twenty notes, each reconciled into the note its title lands on.")
    .action(async (opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.ingestBrain({ client, body: clean({ notes: json(opts.notes) }) }) });
    });
  g_ops_checklist.command("list")
    .description("List an item's checklist")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listOpsChecklist({ client, path: { handle: handle }, body: json(opts.data) as never }) });
    });
  g_ops_checklist.command("add")
    .description("Add a checklist line")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--text <value>", "What the line asks for (markdown, one line).")
    .option("--agent <value>", "The agent type adding the line — pass your own type when you are a coding agent. Omitted, the line is attributed to the caller's identity.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createOpsChecklistItem({ client, path: { handle: handle }, body: clean({ text: str(opts.text), agent: str(opts.agent) }) }) });
    });
  g_ops_checklist.command("update")
    .description("Update a checklist line")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .argument("<itemId>", "The checklist line id (from `list`, `add` or `ops get` → `checklist`).")
    .option("--text <value>", "New text for the line.")
    .option("--status <value>", "Where a checklist line stands — `open` (still to do), `done` (the dev ticked it), `verified` (QA confirmed it) or `returned` (QA sent it back with a `note`; tick it `done` again once fixed).")
    .option("--note <value>", "Why QA returns the line — required when moving it to `returned` (send it alone to reword the note of a returned line), refused on a line that ends up in any other status.")
    .option("--position <value>", "New display position (lines sort ascending; ties by creation order).")
    .option("--agent <value>", "The agent type making the change — pass your own type when you are an agent. Omitted, the change is attributed to the caller's identity.")
    .action(async (handle, itemId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateOpsChecklistItem({ client, path: { handle: handle, itemId: itemId }, body: clean({ text: str(opts.text), status: str(opts.status), note: str(opts.note), position: num(opts.position), agent: str(opts.agent) }) }) });
    });
  g_ops_checklist.command("archive")
    .description("Archive a checklist line")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .argument("<itemId>", "The checklist line id (from `list`, `add` or `ops get` → `checklist`).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, itemId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.archiveOpsChecklistItem({ client, path: { handle: handle, itemId: itemId }, body: json(opts.data) as never }) });
    });
  g_ops_comments.command("list")
    .description("List an item's comments")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listOpsComments({ client, path: { handle: handle }, body: json(opts.data) as never }) });
    });
  g_ops_comments.command("create")
    .description("Comment on an item")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--body <value>", "The comment body as markdown. Mentions (`@teammate`, `@shipeasy`) are parsed from it.")
    .option("--parent-id <value>", "Reply under this top-level comment. Omit / `null` for a top-level comment. Replying to a reply attaches to the same top-level parent (threading is one level deep).")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createOpsComment({ client, path: { handle: handle }, body: clean({ body: str(opts.body), parentId: strOrNull(opts.parentId) }) }) });
    });
  g_ops_comments.command("upload-media")
    .description("Upload an image to embed in a comment")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--content-base64 <value>", "The file bytes, base64-encoded (a bare string or a `data:<mime>;base64,` URI). Pass this or `url`, not both.")
    .option("--url <value>", "A public https URL for the server to fetch the file from (no IP literals or internal hosts; max 25 MiB). Pass this or `contentBase64`, not both.")
    .option("--filename <value>", "File name, e.g. `checkout-overflow.png`. Defaults to the last segment of `url`, else `file`.")
    .option("--mime-type <value>", "Media type, e.g. `image/png`. Defaults from the data URI, the fetched response, or the filename extension.")
    .option("--kind <value>", "Attachment kind. Defaults from the media type (image → screenshot, video → recording, else file). Ignored by the comment-media upload.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createOpsCommentMedia({ client, path: { handle: handle }, body: clean({ contentBase64: str(opts.contentBase64), url: str(opts.url), filename: str(opts.filename), mimeType: str(opts.mimeType), kind: str(opts.kind) }) }) });
    });
  g_ops_fired_alerts.command("list")
    .description("List fired alerts")
    .option("--status <value>", "Filter by lifecycle state. Defaults to `active` (currently firing); `all` returns every status.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listAlerts({ client, query: clean({ status: str(opts.status) }), body: json(opts.data) as never }) });
    });
  g_ops_fired_alerts.command("update")
    .description("Update a fired alert")
    .argument("<id>", "Stable opaque instance id — the same id as the `alert` ops item this instance is.")
    .option("--status <value>", "New lifecycle state, written through to the queue item (`resolved` / `wont_fix` / `open`). `resolved` / `dismissed` stamp their timestamp; `active` re-opens and clears both.")
    .option("--assignee-id <value>", "PERSON owner — a `users.id`, or `null` to clear the assignment.")
    .option("--agent <value>", "AGENT owner — a connected trigger connector's id (`connectors.id`), the built-in `\"jarvis\"` (Enterprise plan only — rejected with `403` otherwise), or `null` to clear. Stored in `assigneeConnectorId` or `assigneeAgent` depending on the value; the two are mutually exclusive.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateAlert({ client, path: { id: id }, body: clean({ status: str(opts.status), assigneeId: strOrNull(opts.assigneeId), agent: strOrNull(opts.agent) }) }) });
    });
  g_ops_fired_alerts.command("relax-options")
    .description("Suggest how to relax a noisy alert's rule")
    .argument("<id>", "The fired alert's id (or its ops item number).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getAlertRelaxOptions({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_ops_fired_alerts.command("noise")
    .description("Mark a fired alert as noise")
    .argument("<id>", "The fired alert's id (or its ops item number).")
    .option("--relax <value>", "`recommended` applies the recommended suggestion; a field name applies that field's suggestion, or exactly `value` when given. Omit to leave the rule alone.")
    .option("--value <value>", "Exact value for the `relax` field. Must loosen the rule. Requires `relax` to name a field.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.markAlertNoise({ client, path: { id: id }, body: clean({ relax: str(opts.relax), value: num(opts.value) }) }) });
    });
  g_ops_investigations.command("list")
    .description("List an item's investigation records")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listOpsInvestigations({ client, path: { handle: handle }, body: json(opts.data) as never }) });
    });
  g_ops_investigations.command("create")
    .description("Record an investigation")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--kind <value>", "Which lifecycle stage the record documents.")
    .option("--summary <value>", "One-line summary of the record.")
    .option("--findings <value>", "The full findings write-up (markdown).")
    .option("--question <value>", "A blocking question for the team (markdown).")
    .option("--qa-notes <value>", "How to verify the fix — QA notes (markdown).")
    .option("--agent <value>", "The agent type producing the record — pass your own type when you are a coding agent.")
    .option("--model <value>", "The model the agent ran on.")
    .option("--connector-id <value>", "The trigger-connector row id the agent ran through.")
    .option("--pr-number <value>", "A PR the record references.")
    .option("--pr-url <value>", "HTML URL of that PR.")
    .option("--sources <value>", "The files/links inspected.")
    .option("--confidence <value>", "Self-reported confidence in the record.")
    .option("--tokens-used <value>", "Tokens the run consumed.")
    .option("--duration-ms <value>", "Run duration in milliseconds.")
    .option("--visibility <value>", "Record visibility. Defaults to `published`; `draft` keeps it out of the panel.")
    .option("--started-at <value>", "ISO-8601 timestamp the work started.")
    .option("--completed-at <value>", "ISO-8601 timestamp the work finished.")
    .option("--session-id <value>", "The agent-run session id, so the dashboard can deep-link to the run.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createOpsInvestigation({ client, path: { handle: handle }, body: clean({ kind: str(opts.kind), summary: str(opts.summary), findings: str(opts.findings), question: str(opts.question), qaNotes: str(opts.qaNotes), agent: str(opts.agent), model: str(opts.model), connectorId: str(opts.connectorId), prNumber: num(opts.prNumber), prUrl: str(opts.prUrl), sources: json(opts.sources), confidence: str(opts.confidence), tokensUsed: num(opts.tokensUsed), durationMs: num(opts.durationMs), visibility: str(opts.visibility), startedAt: str(opts.startedAt), completedAt: str(opts.completedAt), sessionId: str(opts.sessionId) }) }) });
    });
  g_ops_investigations.command("update")
    .description("Update an investigation record")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .argument("<investigationId>", "The investigation record id (from `POST`/`GET .../investigation` or the `runId` an ack/launch returned).")
    .option("--kind <value>", "Reclassify the record's lifecycle stage (e.g. flip a `working` run into `investigated` once findings land).")
    .option("--summary <value>", "One-line summary of the record.")
    .option("--findings <value>", "The full findings write-up (markdown).")
    .option("--question <value>", "A blocking question for the team (markdown).")
    .option("--qa-notes <value>", "How to verify the fix — QA notes (markdown).")
    .option("--model <value>", "The model the agent ran on.")
    .option("--pr-number <value>", "A PR the record references.")
    .option("--pr-url <value>", "HTML URL of that PR.")
    .option("--sources <value>", "The files/links inspected.")
    .option("--confidence <value>", "Self-reported confidence in the record.")
    .option("--tokens-used <value>", "Tokens the run consumed.")
    .option("--duration-ms <value>", "Run duration in milliseconds.")
    .option("--visibility <value>", "Record visibility. `draft` keeps it out of the panel; `published` surfaces it.")
    .option("--completed-at <value>", "ISO-8601 timestamp the work finished. Set it (or flip `kind` off `working`) to mark a run record done.")
    .option("--session-id <value>", "The agent-run session id, so the dashboard can deep-link to the run.")
    .action(async (handle, investigationId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateOpsInvestigation({ client, path: { handle: handle, investigationId: investigationId }, body: clean({ kind: str(opts.kind), summary: str(opts.summary), findings: str(opts.findings), question: str(opts.question), qaNotes: str(opts.qaNotes), model: str(opts.model), prNumber: num(opts.prNumber), prUrl: str(opts.prUrl), sources: json(opts.sources), confidence: str(opts.confidence), tokensUsed: num(opts.tokensUsed), durationMs: num(opts.durationMs), visibility: str(opts.visibility), completedAt: str(opts.completedAt), sessionId: str(opts.sessionId) }) }) });
    });
  g_ops_memory.command("search")
    .description("Search project memory")
    .option("--q <value>", "Free-text query, e.g. `checkout retry`.")
    .option("--paths <value>", "Comma-separated repo-relative files or directories, e.g. `apps/web/src/checkout/,packages/billing/src/retry.ts`.")
    .option("--item <value>", "A queue item — its per-project number (e.g. `7`) or full id. Its title and description become the query; its own entries are excluded.")
    .option("--trail <value>", "A trail — its handle (e.g. `T-12`) or full id. Its title, intent and goal become the query; its own entries and its items' are excluded.")
    .option("--kind <value>", "Only entries of this kind.")
    .option("--limit <value>", "Maximum entries to return (1-50). Defaults to 10.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listOpsMemory({ client, query: clean({ q: str(opts.q), paths: str(opts.paths), item: str(opts.item), trail: str(opts.trail), kind: str(opts.kind), limit: num(opts.limit) }), body: json(opts.data) as never }) });
    });
  g_ops_qa_notes.command("list")
    .description("List an item's QA notes")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--kind <value>", "Only notes of this kind.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listOpsQaNotes({ client, path: { handle: handle }, query: clean({ kind: str(opts.kind) }), body: json(opts.data) as never }) });
    });
  g_ops_qa_notes.command("create")
    .description("Add a QA note to an item")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--kind <value>", "What a QA note is — `narrowing` (only part of the bug still fails), `clarification` (changes what \"fixed\" means), `verification` (a pass/fail verdict on a fix) or `correction` (withdraws an earlier framing).")
    .option("--body <value>", "The note (markdown).")
    .option("--verdict <value>", "The outcome a `verification` note records.")
    .option("--agent <value>", "The agent type writing the note — pass your own type when you are QA automation. Omitted, the note is attributed to the caller's identity.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createOpsQaNote({ client, path: { handle: handle }, body: clean({ kind: str(opts.kind), body: str(opts.body), verdict: str(opts.verdict), agent: str(opts.agent) }) }) });
    });
  g_ops_qa_questions.command("list")
    .description("List an item's QA questions")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--status <value>", "Only questions in this status.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listOpsQaQuestions({ client, path: { handle: handle }, query: clean({ status: str(opts.status) }), body: json(opts.data) as never }) });
    });
  g_ops_qa_questions.command("ask")
    .description("Ask QA a question about an item")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .option("--question <value>", "What you need QA to answer (markdown). Include what you already tried.")
    .option("--agent <value>", "The agent type asking — pass your own type when you are a coding agent. Omitted, the question is attributed to the caller's identity.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.askOpsQaQuestion({ client, path: { handle: handle }, body: clean({ question: str(opts.question), agent: str(opts.agent) }) }) });
    });
  g_ops_qa_questions.command("answer")
    .description("Answer a QA question")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id.")
    .argument("<questionId>", "The question id (from `ask`, `list` or `ops get`).")
    .option("--answer <value>", "QA's answer (markdown).")
    .option("--agent <value>", "The agent type answering — pass your own type when you are QA automation. Omitted, the answer is attributed to the caller's identity.")
    .action(async (handle, questionId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.answerOpsQaQuestion({ client, path: { handle: handle, questionId: questionId }, body: clean({ answer: str(opts.answer), agent: str(opts.agent) }) }) });
    });
  g_ops_questions.command("list")
    .description("List an item's questions")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id, or a trail handle (e.g. `T-12`) for a question on a trail.")
    .option("--status <value>", "Filter by question status, or `all` (the default).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listOpsQuestions({ client, path: { handle: handle }, query: clean({ status: str(opts.status) }), body: json(opts.data) as never }) });
    });
  g_ops_questions.command("ask")
    .description("Ask the team questions about an item")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id, or a trail handle (e.g. `T-12`) for a question on a trail.")
    .option("--questions <value>", "1–4 questions to ask at once.")
    .option("--run-id <value>", "The run (investigation record id) you are working the item under — the `runId` an ack or a launch handed you. Ties the questions to that run so a `resume` delivery continues it.")
    .option("--agent <value>", "The agent type asking — pass your own type when you are a coding agent. Defaults to the run's agent.")
    .option("--delivery <value>", "How the answer gets back to the asker — `resume` re-fires the asking run's trigger connector on the item once every question that run asked is answered; `poll` fires nothing and the asker reads `GET .../questions`.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.askOpsQuestions({ client, path: { handle: handle }, body: clean({ questions: json(opts.questions), runId: str(opts.runId), agent: str(opts.agent), delivery: str(opts.delivery) }) }) });
    });
  g_ops_questions.command("answer")
    .description("Answer a question")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id, or a trail handle (e.g. `T-12`) for a question on a trail.")
    .argument("<questionId>", "The question id (from `ask` or `list`).")
    .option("--selected <value>", "The option labels picked — exactly one for a single-select question (unless answering only with `other`), one or more for `multiSelect`. A platform action option (`action` set) is picked alone.")
    .option("--other <value>", "A free-text \"Other\" answer — or, sent with a platform action option, the note that action posts on the item.")
    .action(async (handle, questionId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.answerOpsQuestion({ client, path: { handle: handle, questionId: questionId }, body: clean({ selected: json(opts.selected), other: str(opts.other) }) }) });
    });
  g_ops_questions.command("cancel")
    .description("Withdraw a question")
    .argument("<handle>", "Per-project item number (e.g. `7`) or the full ops item id, or a trail handle (e.g. `T-12`) for a question on a trail.")
    .argument("<questionId>", "The question id (from `ask` or `list`).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, questionId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.cancelOpsQuestion({ client, path: { handle: handle, questionId: questionId }, body: json(opts.data) as never }) });
    });
  g_ops_review_agents.command("list")
    .description("List review agents")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listTrailAgents({ client, body: json(opts.data) as never }) });
    });
  g_ops_review_agents.command("create")
    .description("Add a review agent")
    .option("--preset <value>", "A preset id from `ops review-agents list` (e.g. `code-review`, `security`, `risk`, `confidence`, `slop`).")
    .option("--key <value>", "Slug the agent's evals are submitted under — lowercase letters, digits and dashes.")
    .option("--name <value>", "")
    .option("--description <value>", "")
    .option("--instructions <value>", "What to review and how to score it.")
    .option("--value-type <value>", "How a review agent's value reads — a `score` from 0 to 100, or a `boolean` signal submitted as 1 (yes) or 0 (no).")
    .option("--polarity <value>", "Which direction is good. Confidence is `higher_is_better`; risk is `lower_is_better`. For a `boolean` agent, `lower_is_better` means a 1 (yes, an issue was found) fails.")
    .option("--threshold <value>", "")
    .option("--blocking <value>", "")
    .option("--trigger <value>", "When a review agent runs — on every `push` to a trail's linked pull request, or only when a review is requested (`manual`).")
    .option("--connector-id <value>", "The coding-agent trigger that runs it — a connector id from `ops agents list`. Omitted, the project's first connected trigger runs it.")
    .option("--enabled <value>", "")
    .action(async (opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createTrailAgent({ client, body: clean({ preset: str(opts.preset), key: str(opts.key), name: str(opts.name), description: str(opts.description), instructions: str(opts.instructions), valueType: str(opts.valueType), polarity: str(opts.polarity), threshold: num(opts.threshold), blocking: bool(opts.blocking), trigger: str(opts.trigger), connectorId: str(opts.connectorId), enabled: bool(opts.enabled) }) }) });
    });
  g_ops_review_agents.command("update")
    .description("Change a review agent")
    .argument("<agentId>", "The review agent's id or key.")
    .option("--name <value>", "")
    .option("--description <value>", "")
    .option("--instructions <value>", "")
    .option("--value-type <value>", "How a review agent's value reads — a `score` from 0 to 100, or a `boolean` signal submitted as 1 (yes) or 0 (no).")
    .option("--polarity <value>", "Which direction is good. Confidence is `higher_is_better`; risk is `lower_is_better`. For a `boolean` agent, `lower_is_better` means a 1 (yes, an issue was found) fails.")
    .option("--threshold <value>", "")
    .option("--blocking <value>", "")
    .option("--trigger <value>", "When a review agent runs — on every `push` to a trail's linked pull request, or only when a review is requested (`manual`).")
    .option("--connector-id <value>", "")
    .option("--enabled <value>", "")
    .action(async (agentId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateTrailAgent({ client, path: { agentId: agentId }, body: clean({ name: str(opts.name), description: strOrNull(opts.description), instructions: str(opts.instructions), valueType: str(opts.valueType), polarity: str(opts.polarity), threshold: num(opts.threshold), blocking: bool(opts.blocking), trigger: str(opts.trigger), connectorId: strOrNull(opts.connectorId), enabled: bool(opts.enabled) }) }) });
    });
  g_ops_review_agents.command("archive")
    .description("Archive a review agent")
    .argument("<agentId>", "The review agent's id or key.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (agentId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.archiveTrailAgent({ client, path: { agentId: agentId }, body: json(opts.data) as never }) });
    });
  g_ops_routing_rules.command("list")
    .description("List tag automation rules")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listOpsRoutingRules({ client, body: json(opts.data) as never }) });
    });
  g_ops_routing_rules.command("create")
    .description("Create a tag automation rule")
    .option("--tags <value>", "Tag names the rule matches (case-insensitive). Tags are created on first use.")
    .option("--types <value>", "Ticket types the rule also fires on.")
    .option("--enabled <value>", "Whether the rule is live. Defaults to `true`.")
    .option("--user <value>", "Person to assign — a user id.")
    .option("--connector <value>", "Connected coding agent to hand the item to — a connector id from `ops agents list`.")
    .option("--agent-prompt <value>", "Steering prompt for the launched agent. Only kept alongside a `connector`.")
    .option("--status <value>", "Lifecycle status of a queue item. The working flow is `open` → `in_progress` → `ready_for_qa` → `resolved` (or `wont_fix`, terminal from any earlier stage). `blocked` marks an item that can't progress until an external dependency clears — a working state a human sets and clears. `ready_for_qa` is what a developer sets once a fix lands; `resolved` is the QA sign-off, normally flipped in the dashboard after verification — set it directly from code only when the fix has been verified end-to-end. `investigating_by_ai` is a system-owned display state — set when the AI agent (Jarvis) picks an item up to investigate, never chosen by a human — so it is shown but not offered as a manual choice. `pending_approval` is the one human-gated holding state: it parks an item OUT of the work queue until a human promotes it to `open` in the dashboard, so `GET /api/admin/ops` excludes it under `status=all`/default and returns it only when requested as an exact `status`. It covers untriaged inbound that must never be auto-implemented — connector requests filed from a customer's connectors panel, and questions funnelled in from the \"Stuck in onboarding?\" assistant — where approving means flipping the status to `open`. Two earlier values were removed in favour of this single gate: `triage` (the onboarding-help bucket, now `pending_approval`) and `triaged` (a redundant \"looked at but not started\" step, now plain `open`). `backlog` is the team's \"accepted, not now\" shelf: an item someone decided is worth keeping but is not scheduled. Like `pending_approval` it is held OUT of the work queue — excluded from `unresolved` and `all`, never auto-launched to an agent, returned only when requested as the exact status — and it lives on the dashboard's Backlog page instead of the ops board. Promoting an item means flipping it to `open` (or delegating it to an agent); anyone, person or agent, may shelve an item by setting `backlog`. Not to be confused with the `backlog` value of `OpsInvestigationState`, which means \"no automation has touched it\".")
    .option("--priority <value>", "Triage priority of a queue item. The lowest tier is `nice_to_have` (not `low`) — carried over from the feature-request \"importance\" scale this priority set replaced.")
    .option("--subscribers <value>", "Emails notified about matching items.")
    .option("--skip-approval <value>", "Let a matching public-intake ticket skip `pending_approval`. Defaults to `false`.")
    .action(async (opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createOpsRoutingRule({ client, body: clean({ tags: list(opts.tags), types: list(opts.types), enabled: bool(opts.enabled), user: str(opts.user), connector: str(opts.connector), agentPrompt: str(opts.agentPrompt), status: str(opts.status), priority: str(opts.priority), subscribers: list(opts.subscribers), skipApproval: bool(opts.skipApproval) }) }) });
    });
  g_ops_trail_gates.command("get")
    .description("Show the merge gates")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getTrailGates({ client, body: json(opts.data) as never }) });
    });
  g_ops_trail_gates.command("set")
    .description("Set the merge gates")
    .option("--up-to-date <value>", "")
    .option("--human-review <value>", "")
    .option("--agent-review <value>", "")
    .option("--evals <value>", "")
    .option("--checks <value>", "")
    .option("--discovered <value>", "Passes when no item discovered on the trail is open at or above `priority`. Off by default; turn it on to say \"a high bug found while building this blocks shipping it\".")
    .option("--ships-dark <value>", "Release gate. Passes when every flag the trail ships behind exists and is not at 100% in prod, so new code merges off. Off by default.")
    .option("--rollback <value>", "Release gate. For a `feature` trail, passes when a rollback kill switch exists. Off by default.")
    .option("--measured <value>", "Release gate. For a `feature` trail, passes when a measuring experiment or metric exists. Off by default.")
    .option("--guarded <value>", "Release gate. Passes when every measured resource has at least one guarding alert rule. Off by default.")
    .option("--copy <value>", "Release gate. Passes when every copy i18n key exists in every published locale of its profile. Off by default.")
    .option("--plan <value>", "Gate. Passes when every release resource the trail's approved plan lists exists on the trail (a flag, kill switch or experiment the person chose while the plan was made). Reads `pending` while a drafted plan waits for approval, and is left out when the trail has no plan yet. On and blocking by default, whoever approved the plan.")
    .option("--require-plan <value>", "Whether a person approves a trail's plan before it builds. Every trail is planned first — starting an agent on a trail with no approved plan fires a read-only plan run, and the build follows the approved plan. On, the plan run asks the person only what the goal leaves open (never how it ships — it chooses that itself), and the plan waits for their approval. Off, it asks nothing and takes its own recommendations; a plan the checks raise no warning on approves itself and the build starts, one with a warning waits for a person.")
    .option("--fix-rounds <value>", "How many times the server re-fires the coding agent with a fix prompt after a change's evals or findings fail. After the cap the trail reads `reviewing`, needs a person. `0` turns the loop off.")
    .option("--goal-window-days <value>", "How many days a delivered trail is watched before its goal metric is judged. A trail is delivered when its plan is approved, every code and tracking item is done and every flag it ships behind is fully rolled out (or, with none, something merged).")
    .option("--max-goal-replans <value>", "How many times shipeasy re-plans a trail on its own after its goal was missed. Each re-plan proposes new options that differ from what was tried. Past the cap the trail is off track and the owner decides; `0` never re-plans automatically.")
    .option("--max-parallel-runs <value>", "How many item runs a trail's build keeps working at once. A build launches an item run for each open item of the current milestone, up to this many; the rest wait for a slot.")
    .option("--attribution-window-hours <value>", "How long after a trail merged an error or alert ticket may be attributed to it. Trails merged inside the window are offered to the investigating agent as candidates.")
    .option("--rollout <value>", "How the flag a trail ships behind is ramped after merge — the release controller's plan (see the design doc, the release controller). Part of the plan's release block; the project's defaults live in `trail-gates` `rollout`. The controller runs on the alerts cron, so a hold shorter than the cron interval rounds up to the next tick.")
    .option("--autopilot <value>", "What autopilot may do and spend on one trail. Crossing any one pauses it at a safe point and hands the trail to its owner. The project's defaults live in `trail-gates` `autopilot`.")
    .option("--intake-matching <value>", "Whether new and still-open errors, alerts, bugs and feature requests are compared with the project's open trails. A confident match attaches the item to the trail with the evidence; a weak one lands under the trail's possibly related list for its owner to confirm or reject. Matching never creates a trail.")
    .option("--repos <value>", "Per-repo overrides keyed by `owner/repo`. An override replaces the project's `checks.required` for changes in that repo; every other gate stays project-wide.")
    .action(async (opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateTrailGates({ client, body: clean({ upToDate: json(opts.upToDate), humanReview: json(opts.humanReview), agentReview: json(opts.agentReview), evals: json(opts.evals), checks: json(opts.checks), discovered: json(opts.discovered), shipsDark: json(opts.shipsDark), rollback: json(opts.rollback), measured: json(opts.measured), guarded: json(opts.guarded), copy: json(opts.copy), plan: json(opts.plan), requirePlan: bool(opts.requirePlan), fixRounds: num(opts.fixRounds), goalWindowDays: num(opts.goalWindowDays), maxGoalReplans: num(opts.maxGoalReplans), maxParallelRuns: num(opts.maxParallelRuns), attributionWindowHours: num(opts.attributionWindowHours), rollout: json(opts.rollout), autopilot: json(opts.autopilot), intakeMatching: bool(opts.intakeMatching), repos: json(opts.repos) }) }) });
    });
  const g_ops_trigger_create = defineGroup(g_ops_trigger, "create", { summary: "Create a recurring coding-agent trigger", help: "A trigger is an unattended, scheduled agent run: on a cron cadence it runs the\nshipeasy-ops-work loop in --pr mode against your project — one atomic diff and\nONE pull request per fixed item, nothing auto-merges.\n\nWhatever the provider, the scheduled run executes this trigger prompt (headless\nCLIs take it as the prompt; cloud agents as the task body):\n\n  You are an unattended Shipeasy maintenance run. Authenticate every `shipeasy`\n  call with these env vars (the CLI reads them directly — do NOT run\n  `shipeasy login`, never echo the token). Put them at the top of EVERY shell\n  invocation that calls `shipeasy`; each command runs in a fresh shell:\n\n  export SHIPEASY_CLI_TOKEN=\"<OPS_KEY>\"\n  export SHIPEASY_PROJECT_ID=\"<PROJECT_ID>\"\n\n  Ensure the repo is bound: test -f .shipeasy || printf '{\"project_id\":\"<PROJECT_ID>\"}\\n' > .shipeasy\n  (never commit .shipeasy).\n\n  Refresh to the latest plugin + CLI, then run the ops work loop in --pr mode:\n    <PLUGIN-INSTALL-FOR-THIS-HOST>       # plugin install for claude/copilot, or `npx -y skills add …`\n    npm install -g @shipeasy/cli@latest\n  Then follow the installed shipeasy-ops-work (--pr) workflow verbatim: burn down\n  the queue, one atomic diff per item, open ONE PR per item from a safe branch\n  prefix, flip each to ready_for_qa, add \"Closes #<issue>\" where an item has a\n  connected GitHub issue. If the queue is empty, exit cleanly. Never merge.\n\n<OPS_KEY> is a restricted `ops` key — mint with\n`npx -y @shipeasy/cli@latest keys create --type ops`. It reads the queue, flips\nstatus, links the PR it opens, and creates resources only; it can never edit or\ndelete existing resources, and auto-extends its 7-day expiry on each run.\n<PROJECT_ID> comes from the bound .shipeasy. Never print either value.\n\nSafety: auto-approve flags (--approval-mode=yolo, --dangerously-skip-permissions,\n…) remove the human gate — run only in an isolated env. Unattended loops spend\ntokens/credits on a cadence: start weekly/daily and watch the first runs." });
  g_ops_trigger_create.argument("[provider]", "One of the subcommands below.");
  g_ops_trigger_create.action((provider) => {
    if (!provider) return g_ops_trigger_create.help();
    console.log("Direct (Shipeasy-fired) triggers are not supported for this platform — it\nexposes no HTTP \"start a run\" endpoint our Worker can call. Supported here:\nclaude, cursor, copilot — see\n`shipeasy ops trigger create <provider> --help`.\n\nPlatform-scheduled setup instead (the platform's own scheduler fires the\nrun; nothing to register in Shipeasy):\n\n1. Mint the restricted ops key (`shipeasy sdk keys create --type ops --json`)\n   and read the project id from .shipeasy. Never print either.\n2. Build the trigger prompt (run `shipeasy ops trigger create claude --help`\n   for the shared template) with the key, project id, and your platform's\n   install line substituted.\n3. Schedule a headless run with it — a GitHub Actions `schedule:` cron\n   (always-on; credentials as repo secrets incl. a GH_TOKEN/PAT with\n   contents:write + pull-requests:write) or a local cron/daemon (machine\n   must stay awake):\n\n     codex     GitHub Actions cron → `codex cloud exec --env <ENV_ID> \"<PROMPT>\"`\n               (submits a Codex Cloud task — machine-off; configure network +\n               SHIPEASY_* secrets once at chatgpt.com/codex/cloud/settings/environments)\n     windsurf  Devin Scheduled Sessions (cloud cron; WINDSURF/DEVIN API key)\n     cline     `cline schedule create --cron \"…\" --prompt \"<PROMPT>\"` (local daemon)\n     openclaw  `openclaw cron create \"…\" \"<PROMPT>\"` (local gateway; static API key)\n     opencode  `opencode run \"<PROMPT>\"` + external cron (permission: \"allow\")\n     continue  `cn -p --auto \"<PROMPT>\"` + external cron (CONTINUE_API_KEY)\n\n4. Verify one manual fire (expect a PR or a clean empty-queue exit) and\n   manage/pause it on that platform's scheduler.");
    process.exitCode = 1;
  });
  g_ops_trigger_create.command("claude")
    .description("Register a Claude Code scheduled routine as the trigger connector")
    .option("--name <value>", "Human-readable connector label.")
    .option("--events <value>", "Events that auto-fire the routine. Defaults to empty so the trigger does not auto-fire paid runs until events are subscribed.")
    .option("--config <value>", "Non-secret config for a Claude trigger.")
    .option("--token <value>", "The routine's fire bearer token (secret). **Optional** — a tokenless trigger is recorded but not fireable until a token is added later. Encrypted into the credentials cipher; never persisted in `config` or returned.")
    .option("--enabled <value>", "Whether the trigger is active on create.")
    .addHelpText("after", "\nA trigger is an unattended, scheduled agent run: on a cron cadence it runs the\nshipeasy-ops-work loop in --pr mode against your project — one atomic diff and\nONE pull request per fixed item, nothing auto-merges.\n\nWhatever the provider, the scheduled run executes this trigger prompt (headless\nCLIs take it as the prompt; cloud agents as the task body):\n\n  You are an unattended Shipeasy maintenance run. Authenticate every `shipeasy`\n  call with these env vars (the CLI reads them directly — do NOT run\n  `shipeasy login`, never echo the token). Put them at the top of EVERY shell\n  invocation that calls `shipeasy`; each command runs in a fresh shell:\n\n  export SHIPEASY_CLI_TOKEN=\"<OPS_KEY>\"\n  export SHIPEASY_PROJECT_ID=\"<PROJECT_ID>\"\n\n  Ensure the repo is bound: test -f .shipeasy || printf '{\"project_id\":\"<PROJECT_ID>\"}\\n' > .shipeasy\n  (never commit .shipeasy).\n\n  Refresh to the latest plugin + CLI, then run the ops work loop in --pr mode:\n    <PLUGIN-INSTALL-FOR-THIS-HOST>       # plugin install for claude/copilot, or `npx -y skills add …`\n    npm install -g @shipeasy/cli@latest\n  Then follow the installed shipeasy-ops-work (--pr) workflow verbatim: burn down\n  the queue, one atomic diff per item, open ONE PR per item from a safe branch\n  prefix, flip each to ready_for_qa, add \"Closes #<issue>\" where an item has a\n  connected GitHub issue. If the queue is empty, exit cleanly. Never merge.\n\n<OPS_KEY> is a restricted `ops` key — mint with\n`npx -y @shipeasy/cli@latest keys create --type ops`. It reads the queue, flips\nstatus, links the PR it opens, and creates resources only; it can never edit or\ndelete existing resources, and auto-extends its 7-day expiry on each run.\n<PROJECT_ID> comes from the bound .shipeasy. Never print either value.\n\nSafety: auto-approve flags (--approval-mode=yolo, --dangerously-skip-permissions,\n…) remove the human gate — run only in an isolated env. Unattended loops spend\ntokens/credits on a cadence: start weekly/daily and watch the first runs.\n\nThe reference implementation — a routine in Anthropic's cloud, no GitHub\nActions. The routines API is reachable only by the agent's in-process\nRemoteTrigger tool, so provisioning is a hybrid split:\n\n1. `shipeasy ops trigger prep --frequency <4h|6h|daily|weekdays|weekly|cron>`\n   mints the restricted ops key, resolves repo + cron, and writes the exact\n   RemoteTrigger create body to a 0600 temp file (the key is never printed).\n2. The agent picks an environment_id from its RemoteTrigger env list — the\n   environment's network access must allow shipeasy.ai + api.shipeasy.ai\n   (Custom network; new envs default to Trusted, which fails every shipeasy\n   call) — then calls RemoteTrigger {action:\"create\"} and captures trig_….\n   Verify with {action:\"run\"} (confirm first — it spends tokens and may open\n   a real PR).\n3. Register the connector (idempotent by routineId; tokenless is fine):\n\n     shipeasy ops trigger create claude --config '{\"routineId\":\"trig_…\"}'\n\nThe fire token (\"Fire now\" + event auto-fire) is web-UI-only: open\nhttps://claude.ai/code/routines → the routine → add an API trigger →\nGenerate token, then re-run the create with --token <token> and optionally\n--events '[\"bug.created\",\"feature_request.created\"]' — the same row is\nupgraded in place. GitHub access is connected once via /web-setup or the\nClaude GitHub App. Manage/pause the routine at claude.ai/code/routines.\n")
    .action(async (opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createTriggerConnector({ client, body: clean({ name: str(opts.name), events: list(opts.events), config: json(opts.config), token: str(opts.token), enabled: bool(opts.enabled), provider: "claude_trigger" }) }) });
    });
  g_ops_trigger_create.command("cursor")
    .description("Register a Cursor cloud-agent trigger (cold-fire; Shipeasy launches the run)")
    .option("--name <value>", "Human-readable connector label.")
    .option("--events <value>", "Events that auto-fire a cold cloud-agent run. Defaults to empty.")
    .option("--config <value>", "Non-secret config for a Cursor trigger.")
    .option("--api-key <value>", "Cursor API key that launches the run (secret). Encrypted into the credentials cipher; never returned.")
    .option("--ops-key <value>", "Restricted Shipeasy ops key (secret). Sent as the Bearer for the Shipeasy MCP server handed to each run inline — never in the prompt text or the run env. Encrypted; never returned.")
    .option("--enabled <value>", "Whether the trigger is active on create.")
    .addHelpText("after", "\nA trigger is an unattended, scheduled agent run: on a cron cadence it runs the\nshipeasy-ops-work loop in --pr mode against your project — one atomic diff and\nONE pull request per fixed item, nothing auto-merges.\n\nWhatever the provider, the scheduled run executes this trigger prompt (headless\nCLIs take it as the prompt; cloud agents as the task body):\n\n  You are an unattended Shipeasy maintenance run. Authenticate every `shipeasy`\n  call with these env vars (the CLI reads them directly — do NOT run\n  `shipeasy login`, never echo the token). Put them at the top of EVERY shell\n  invocation that calls `shipeasy`; each command runs in a fresh shell:\n\n  export SHIPEASY_CLI_TOKEN=\"<OPS_KEY>\"\n  export SHIPEASY_PROJECT_ID=\"<PROJECT_ID>\"\n\n  Ensure the repo is bound: test -f .shipeasy || printf '{\"project_id\":\"<PROJECT_ID>\"}\\n' > .shipeasy\n  (never commit .shipeasy).\n\n  Refresh to the latest plugin + CLI, then run the ops work loop in --pr mode:\n    <PLUGIN-INSTALL-FOR-THIS-HOST>       # plugin install for claude/copilot, or `npx -y skills add …`\n    npm install -g @shipeasy/cli@latest\n  Then follow the installed shipeasy-ops-work (--pr) workflow verbatim: burn down\n  the queue, one atomic diff per item, open ONE PR per item from a safe branch\n  prefix, flip each to ready_for_qa, add \"Closes #<issue>\" where an item has a\n  connected GitHub issue. If the queue is empty, exit cleanly. Never merge.\n\n<OPS_KEY> is a restricted `ops` key — mint with\n`npx -y @shipeasy/cli@latest keys create --type ops`. It reads the queue, flips\nstatus, links the PR it opens, and creates resources only; it can never edit or\ndelete existing resources, and auto-extends its 7-day expiry on each run.\n<PROJECT_ID> comes from the bound .shipeasy. Never print either value.\n\nSafety: auto-approve flags (--approval-mode=yolo, --dangerously-skip-permissions,\n…) remove the human gate — run only in an isolated env. Unattended loops spend\ntokens/credits on a cadence: start weekly/daily and watch the first runs.\n\nCursor cloud agents are cold-fireable: one authenticated POST to\nhttps://api.cursor.com/v1/agents starts a run from nothing, and\nautoCreatePR opens the PR via Cursor's GitHub App. Registering the\nconnector stores both credentials, so Shipeasy can fire it on demand and\non subscribed events; the ops key rides the launch envVars (never the\nprompt):\n\n  shipeasy ops trigger create cursor \\\n    --config '{\"repoUrl\":\"https://github.com/<owner>/<repo>\",\"projectId\":\"<prj_…>\"}' \\\n    --api-key <CURSOR_API_KEY> --ops-key <ops_…>\n\nFor a fixed cadence (nightly runs without new feedback) add a Cursor\nAutomation (cursor.com/automations) with the same trigger prompt — cron +\n\"Pull request creation\" enabled. Note: Automations always run in Max Mode\n(billed on cloud-agent usage).\n")
    .action(async (opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createTriggerConnector({ client, body: clean({ name: str(opts.name), events: list(opts.events), config: json(opts.config), apiKey: str(opts.apiKey), opsKey: str(opts.opsKey), enabled: bool(opts.enabled), provider: "cursor_trigger" }) }) });
    });
  g_ops_trigger_create.command("copilot")
    .description("Register a GitHub Copilot cloud-agent trigger")
    .option("--name <value>", "Human-readable connector label.")
    .option("--events <value>", "Events that auto-fire a Copilot agent task. Defaults to empty.")
    .option("--config <value>", "Non-secret config for a Copilot trigger.")
    .option("--token <value>", "Copilot-licensed user PAT (secret). The ops key lives in the repo's GitHub \"Agents\" secret store and is never sent through Shipeasy. Encrypted; never returned.")
    .option("--enabled <value>", "Whether the trigger is active on create.")
    .addHelpText("after", "\nA trigger is an unattended, scheduled agent run: on a cron cadence it runs the\nshipeasy-ops-work loop in --pr mode against your project — one atomic diff and\nONE pull request per fixed item, nothing auto-merges.\n\nWhatever the provider, the scheduled run executes this trigger prompt (headless\nCLIs take it as the prompt; cloud agents as the task body):\n\n  You are an unattended Shipeasy maintenance run. Authenticate every `shipeasy`\n  call with these env vars (the CLI reads them directly — do NOT run\n  `shipeasy login`, never echo the token). Put them at the top of EVERY shell\n  invocation that calls `shipeasy`; each command runs in a fresh shell:\n\n  export SHIPEASY_CLI_TOKEN=\"<OPS_KEY>\"\n  export SHIPEASY_PROJECT_ID=\"<PROJECT_ID>\"\n\n  Ensure the repo is bound: test -f .shipeasy || printf '{\"project_id\":\"<PROJECT_ID>\"}\\n' > .shipeasy\n  (never commit .shipeasy).\n\n  Refresh to the latest plugin + CLI, then run the ops work loop in --pr mode:\n    <PLUGIN-INSTALL-FOR-THIS-HOST>       # plugin install for claude/copilot, or `npx -y skills add …`\n    npm install -g @shipeasy/cli@latest\n  Then follow the installed shipeasy-ops-work (--pr) workflow verbatim: burn down\n  the queue, one atomic diff per item, open ONE PR per item from a safe branch\n  prefix, flip each to ready_for_qa, add \"Closes #<issue>\" where an item has a\n  connected GitHub issue. If the queue is empty, exit cleanly. Never merge.\n\n<OPS_KEY> is a restricted `ops` key — mint with\n`npx -y @shipeasy/cli@latest keys create --type ops`. It reads the queue, flips\nstatus, links the PR it opens, and creates resources only; it can never edit or\ndelete existing resources, and auto-extends its 7-day expiry on each run.\n<PROJECT_ID> comes from the bound .shipeasy. Never print either value.\n\nSafety: auto-approve flags (--approval-mode=yolo, --dangerously-skip-permissions,\n…) remove the human gate — run only in an isolated env. Unattended loops spend\ntokens/credits on a cadence: start weekly/daily and watch the first runs.\n\nCopilot's cloud agent starts from one authenticated POST to\nhttps://api.github.com/agents/repos/<owner>/<repo>/tasks with\n{ prompt, create_pull_request: true }. Auth is a user-to-server token\nONLY: a fine-grained user PAT with the \"Agent tasks\" repo permission\n(read+write) for a Copilot-licensed account — the Actions GITHUB_TOKEN and\nGitHub App installation tokens are rejected. The agent reads\nSHIPEASY_CLI_TOKEN from the repo's own Agents secret store, so Shipeasy\nstores only the PAT:\n\n  shipeasy ops trigger create copilot \\\n    --config '{\"owner\":\"<owner>\",\"repo\":\"<repo>\"}' --token <fine-grained PAT>\n\nSet SHIPEASY_CLI_TOKEN (the restricted ops key) + SHIPEASY_PROJECT_ID in\nthe repo's Agents secrets first. For a fixed cadence use Copilot\nautomations (repo Agents tab; hourly/daily/weekly, private/internal repos\nonly) or a scheduled Actions job running `gh agent-task create`.\n")
    .action(async (opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createTriggerConnector({ client, body: clean({ name: str(opts.name), events: list(opts.events), config: json(opts.config), token: str(opts.token), enabled: bool(opts.enabled), provider: "copilot_trigger" }) }) });
    });
  g_release_configs.command("list")
    .description("List dynamic configs")
    .option("--limit <value>", "Page size (1–500). Defaults to 100.")
    .option("--cursor <value>", "Opaque cursor returned in the previous page's `next_cursor`. Omit for the first page.")
    .option("--q <value>", "Case-insensitive substring filter across the resource's human-readable text columns (e.g. `name`, `title`, `description`). OR-matched across those columns; omit to return everything.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listConfigs({ client, query: clean({ limit: num(opts.limit), cursor: str(opts.cursor), q: str(opts.q) }), body: json(opts.data) as never }) });
    });
  g_release_configs.command("create")
    .description("Create a dynamic config")
    .argument("<name>", "Stable config/killswitch key in `folder.name` form (two lowercase segments separated by a dot, e.g. `pricing.tiers`). Immutable after create.")
    .option("--description <value>", "Optional free-form description shown in the dashboard. Max 512 chars.")
    .option("--folder <value>", "Optional folder name grouping items in the dashboard. Alphanumeric, `_` or `-` (no `/`). Part of the SDK lookup key (`<folder>/<name>`).")
    .option("--schema <value>", "JSON Schema (draft 2020-12) describing the shape of the config value. Top-level `type` must be `'object'`; every published value is validated against this schema.")
    .option("--value <value>", "Initial config value. Either a single JSON object applied to every env, or a `{ env: value }` map seeding per-env values. Must match `schema`. Defaults to `{}` on every env when omitted.")
    .option("--dev <value>", "Seed the **dev** env's initial value (version 1), overriding `value` for dev. Published immediately. Must match `schema`.")
    .option("--staging <value>", "Seed the **staging** env's initial value (version 1), overriding `value` for staging. Published immediately. Must match `schema`.")
    .option("--prod <value>", "Seed the **prod** env's initial value (version 1), overriding `value` for prod. Published immediately. Must match `schema`.")
    .action(async (name, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createConfig({ client, body: clean({ name: name, description: str(opts.description), folder: strOrNull(opts.folder), schema: json(opts.schema), value: json(opts.value), dev: json(opts.dev), staging: json(opts.staging), prod: json(opts.prod) }) }) });
    });
  g_release_configs.command("get")
    .description("Get one config")
    .argument("<id>", "Stable opaque config id (`cfg_…`) or the config's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getConfig({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_configs.command("update")
    .description("Update a dynamic config")
    .argument("<id>", "Stable opaque config id (`cfg_…`) or the config's `name`.")
    .option("--schema <value>", "Replacement schema. When supplied, the new schema is validated against every published value before it lands.")
    .option("--value <value>", "Flat value applied to **every** env. Publishes a new version per env. To publish one env only, pass that env's key (`dev`/`staging`/`prod`) instead.")
    .option("--dev <value>", "Publish a new version to the **dev** env only, immediately (no draft). Overrides `value` for dev. Must match the effective schema.")
    .option("--staging <value>", "Publish a new version to the **staging** env only, immediately (no draft). Overrides `value` for staging. Must match the effective schema.")
    .option("--prod <value>", "Publish a new version to the **prod** env only, immediately (no draft). Overrides `value` for prod. Must match the effective schema.")
    .option("--folder <value>", "Optional folder name grouping items in the dashboard. Alphanumeric, `_` or `-` (no `/`). Part of the SDK lookup key (`<folder>/<name>`).")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateConfig({ client, path: { id: id }, body: clean({ schema: json(opts.schema), value: json(opts.value), dev: json(opts.dev), staging: json(opts.staging), prod: json(opts.prod), folder: strOrNull(opts.folder) }) }) });
    });
  g_release_configs.command("archive")
    .description("Delete a dynamic config")
    .argument("<id>", "Stable opaque config id (`cfg_…`) or the config's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.deleteConfig({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_configs.command("update-schema")
    .description("Update a config schema")
    .argument("<id>", "Stable opaque config id (`cfg_…`) or the config's `name`.")
    .option("--schema <value>", "Replacement JSON Schema (draft 2020-12). Validated against every published value before it lands.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateConfigSchema({ client, path: { id: id }, body: clean({ schema: json(opts.schema) }) }) });
    });
  g_release_experiments.command("list")
    .description("List experiments")
    .option("--limit <value>", "Page size (1–500). Defaults to 100.")
    .option("--cursor <value>", "Opaque cursor returned in the previous page's `next_cursor`. Omit for the first page.")
    .option("--status <value>", "Filter by lifecycle status. Pass `archived` to return the archive tab; any other value (or omitting it) returns the non-archived experiments.")
    .option("--q <value>", "Case-insensitive substring filter across the resource's human-readable text columns (e.g. `name`, `title`, `description`). OR-matched across those columns; omit to return everything.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listExperiments({ client, query: clean({ limit: num(opts.limit), cursor: str(opts.cursor), status: str(opts.status), q: str(opts.q) }), body: json(opts.data) as never }) });
    });
  g_release_experiments.command("create")
    .description("Create an experiment")
    .argument("<name>", "Stable experiment key. Single segment or `folder.name` (a-z, 0-9, `_`/`-`; max 128 chars). Used by SDKs as `Shipeasy.getExperiment(user, '<name>')`. Immutable after create.")
    .option("--description <value>", "Free-form description. Max 2000 chars, markdown rendered in the dashboard.")
    .option("--hypothesis <value>", "Hypothesis statement shown in the editor. Display-only.")
    .option("--tag <value>", "Short tag chip rendered next to the name. Display-only.")
    .option("--owner-email <value>", "Owner email. Display-only.")
    .option("--audience <value>", "Audience label shown in the editor. Display-only.")
    .option("--bucket-by <value>", "")
    .option("--folder <value>", "Optional folder name grouping items in the dashboard. Alphanumeric, `_` or `-` (no `/`). Part of the SDK lookup key (`<folder>/<name>`).")
    .option("--universe <value>", "Name of an existing universe in the project. Returns `422` if the universe doesn't exist.")
    .option("--targeting-gate <value>", "Optional gate name (a `targeting`-type flag). Only callers that pass the gate are enrolled in the experiment.")
    .option("--holdout-gate <value>", "Optional per-experiment holdout gate — the name of a `holdout`-type flag (public % + whitelist). A caller the flag passes is *held out* (never assigned, sees the universe defaults). Distinct from the universe-level holdout.")
    .option("--allocation-pct <value>", "Share of the (gated) audience allocated to the experiment, in basis points (0–10000 = 0%–100%). `0` = unallocated. Under pooled assignment this is the size of the universe-pool slice claimed. Use `allocation_percent` (0–100) below to think in percent. Immutable while the experiment is running.")
    .option("--allocation-percent <value>", "Allocation as a **percentage** (0–100, fractional ok). Friendlier alias for `allocation_pct`; converted to basis points server-side (e.g. `50` = 5000 bp). If both are set, `allocation_percent` wins.")
    .option("--reserved-headroom <value>", "Basis points of this experiment's split kept empty (0–10000) so a new variant can be appended into it while running without reshuffling. Group weights must sum to `10000 − reserved_headroom`. Defaults to the universe's `recommended_headroom` when omitted.")
    .option("--salt <value>", "Hash salt for bucketing. Auto-generated if omitted. Immutable while running.")
    .option("--params <value>", "**Deprecated** — the universe now owns the config schema (`param_schema`). Retained for back-compat; new experiments should leave this empty and declare params on the universe. Map of param-name → scalar type.")
    .option("--groups <value>", "Two or more variants. Weights must sum to `10000 − reserved_headroom`. Existing weights are immutable while running, but a new variant may be appended into the reserved tail.")
    .option("--significance-threshold <value>", "p-value cutoff used by the analysis pass. Defaults to `0.05`. Values other than 0.05 require Pro plan or higher.")
    .option("--min-runtime-days <value>", "Minimum days the experiment must run before results are considered conclusive.")
    .option("--min-sample-size <value>", "Minimum exposures per group before results are considered conclusive.")
    .option("--sequential-testing <value>", "Enable sequential testing (always-valid p-values). Requires Premium plan or higher.")
    .option("--goal-metric <value>", "Inline metric — a DSL `query`, or an `event` (+ `aggregation`/`value`) the server compiles into one.")
    .option("--guardrail-metrics <value>", "Up to 10 guardrail metrics defined inline. Each is upserted (event + metric) and attached with role=guardrail.")
    .action(async (name, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createExperiment({ client, body: clean({ name: name, description: strOrNull(opts.description), hypothesis: strOrNull(opts.hypothesis), tag: strOrNull(opts.tag), owner_email: strOrNull(opts.ownerEmail), audience: strOrNull(opts.audience), bucket_by: strOrNull(opts.bucketBy), folder: strOrNull(opts.folder), universe: str(opts.universe), targeting_gate: strOrNull(opts.targetingGate), holdout_gate: strOrNull(opts.holdoutGate), allocation_pct: num(opts.allocationPct), allocation_percent: num(opts.allocationPercent), reserved_headroom: num(opts.reservedHeadroom), salt: str(opts.salt), params: json(opts.params), groups: json(opts.groups), significance_threshold: num(opts.significanceThreshold), min_runtime_days: num(opts.minRuntimeDays), min_sample_size: num(opts.minSampleSize), sequential_testing: bool(opts.sequentialTesting), goal_metric: json(opts.goalMetric), guardrail_metrics: json(opts.guardrailMetrics) }) }) });
    });
  g_release_experiments.command("get")
    .description("Get one experiment")
    .argument("<id>", "Stable opaque experiment id (`exp_…`) or the experiment's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getExperiment({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_experiments.command("update")
    .description("Update an experiment")
    .argument("<id>", "Stable opaque experiment id (`exp_…`) or the experiment's `name`.")
    .option("--name <value>", "Stable experiment key. Single segment or `folder.name` (a-z, 0-9, `_`/`-`; max 128 chars). Used by SDKs as `Shipeasy.getExperiment(user, '<name>')`. Immutable after create.")
    .option("--description <value>", "")
    .option("--hypothesis <value>", "")
    .option("--tag <value>", "")
    .option("--owner-email <value>", "")
    .option("--audience <value>", "")
    .option("--bucket-by <value>", "")
    .option("--folder <value>", "Optional folder name grouping items in the dashboard. Alphanumeric, `_` or `-` (no `/`). Part of the SDK lookup key (`<folder>/<name>`).")
    .option("--targeting-gate <value>", "")
    .option("--holdout-gate <value>", "Per-experiment holdout gate — the name of a `holdout`-type flag, or `null` to clear. A caller the flag passes is held out.")
    .option("--allocation-pct <value>", "Basis-points allocation (0–10000). Use `allocation_percent` (0–100) for percent. Immutable while the experiment is running.")
    .option("--reserved-headroom <value>", "Basis points of the split kept empty for appended variants. Group weights must sum to `10000 − reserved_headroom`. May be shrunk (never grown into existing weights) while running when appending a variant.")
    .option("--allocation-percent <value>", "Allocation as a **percentage** (0–100). Friendlier alias for `allocation_pct`; converted to basis points server-side. Wins over `allocation_pct` if both are supplied. Immutable while running.")
    .option("--salt <value>", "Hash salt. Immutable while running.")
    .option("--universe <value>", "New universe name. Immutable while running. Returns `422` if the universe doesn't exist.")
    .option("--params <value>", "**Deprecated** — the universe owns the config schema (`param_schema`). Retained for back-compat. Map of param-name → scalar type.")
    .option("--groups <value>", "Replacement groups. Weights must sum to `10000 − reserved_headroom`. Existing weights/values are immutable while running; a new variant may be appended into the reserved tail.")
    .option("--significance-threshold <value>", "")
    .option("--min-runtime-days <value>", "")
    .option("--min-sample-size <value>", "")
    .option("--sequential-testing <value>", "")
    .option("--goal-metric <value>", "Inline metric — a DSL `query`, or an `event` (+ `aggregation`/`value`) the server compiles into one.")
    .option("--guardrail-metrics <value>", "Replaces the guardrail set wholesale (event auto-upserted per entry).")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateExperiment({ client, path: { id: id }, body: clean({ name: str(opts.name), description: strOrNull(opts.description), hypothesis: strOrNull(opts.hypothesis), tag: strOrNull(opts.tag), owner_email: strOrNull(opts.ownerEmail), audience: strOrNull(opts.audience), bucket_by: strOrNull(opts.bucketBy), folder: strOrNull(opts.folder), targeting_gate: strOrNull(opts.targetingGate), holdout_gate: strOrNull(opts.holdoutGate), allocation_pct: num(opts.allocationPct), reserved_headroom: num(opts.reservedHeadroom), allocation_percent: num(opts.allocationPercent), salt: str(opts.salt), universe: str(opts.universe), params: json(opts.params), groups: json(opts.groups), significance_threshold: num(opts.significanceThreshold), min_runtime_days: num(opts.minRuntimeDays), min_sample_size: num(opts.minSampleSize), sequential_testing: bool(opts.sequentialTesting), goal_metric: json(opts.goalMetric), guardrail_metrics: json(opts.guardrailMetrics) }) }) });
    });
  g_release_experiments.command("archive")
    .description("Delete an experiment")
    .argument("<id>", "Stable opaque experiment id (`exp_…`) or the experiment's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.deleteExperiment({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_experiments.command("start")
    .description("Start an experiment (draft → running)")
    .argument("<id>", "Stable opaque experiment id (`exp_…`) or the experiment's `name`.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.setExperimentStatus({ client, path: { id: id }, body: clean({ status: "running" }) }) });
    });
  g_release_experiments.command("stop")
    .description("Stop a running experiment")
    .argument("<id>", "Stable opaque experiment id (`exp_…`) or the experiment's `name`.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.setExperimentStatus({ client, path: { id: id }, body: clean({ status: "stopped" }) }) });
    });
  g_release_experiments.command("restore")
    .description("Restore an archived experiment (→ draft)")
    .argument("<id>", "Stable opaque experiment id (`exp_…`) or the experiment's `name`.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.setExperimentStatus({ client, path: { id: id }, body: clean({ status: "draft" }) }) });
    });
  g_release_experiments.command("set-metrics")
    .description("Attach metrics")
    .argument("<id>", "Stable opaque experiment id (`exp_…`) or the experiment's `name`.")
    .option("--metrics <value>", "Replacement metrics list — replaces the current attachments wholesale.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.setExperimentMetrics({ client, path: { id: id }, body: clean({ metrics: json(opts.metrics) }) }) });
    });
  g_release_experiments.command("results")
    .description("Get analysis results")
    .argument("<id>", "Stable opaque experiment id (`exp_…`) or the experiment's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getExperimentResults({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_experiments.command("timeseries")
    .description("Get analysis timeseries")
    .argument("<id>", "Stable opaque experiment id (`exp_…`) or the experiment's `name`.")
    .option("--metric <value>", "Optional metric name to filter the series.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getExperimentTimeseries({ client, path: { id: id }, query: clean({ metric: str(opts.metric) }), body: json(opts.data) as never }) });
    });
  g_release_experiments.command("reanalyze")
    .description("Re-queue analysis")
    .argument("<id>", "Stable opaque experiment id (`exp_…`) or the experiment's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.reanalyzeExperiment({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_experiments.command("readout-create")
    .description("Mint a readout snapshot")
    .argument("<id>", "Stable opaque experiment id (`exp_…`) or the experiment's `name`.")
    .option("--kind <value>", "Why the snapshot is being minted — `manual` (\"Share readout\"), or automatically on `ship` / `stop`.")
    .option("--acknowledged-caveat-ids <value>", "Ids of the open caveats the caller ticked (decision-gating acknowledgment). Unlisted caveats are stored as unacknowledged.")
    .option("--require-all-acknowledged <value>", "When `true`, refuse (`422`) to mint while any open caveat is not listed in `acknowledgedCaveatIds` — server-side ship gating.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createExperimentReadout({ client, path: { id: id }, body: clean({ kind: str(opts.kind), acknowledgedCaveatIds: json(opts.acknowledgedCaveatIds), requireAllAcknowledged: bool(opts.requireAllAcknowledged) }) }) });
    });
  g_release_experiments.command("readout-get")
    .description("Get a readout snapshot")
    .argument("<id>", "Stable opaque experiment id (`exp_…`) or the experiment's `name`.")
    .argument("<readoutId>", "Readout snapshot id, as returned by `createExperimentReadout`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, readoutId, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getExperimentReadout({ client, path: { id: id, readoutId: readoutId }, body: json(opts.data) as never }) });
    });
  g_release_flags.command("list")
    .description("List feature gates")
    .option("--limit <value>", "Page size (1–500). Defaults to 100.")
    .option("--cursor <value>", "Opaque cursor returned in the previous page's `next_cursor`. Omit for the first page.")
    .option("--q <value>", "Case-insensitive substring filter across the resource's human-readable text columns (e.g. `name`, `title`, `description`). OR-matched across those columns; omit to return everything.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listGates({ client, query: clean({ limit: num(opts.limit), cursor: str(opts.cursor), q: str(opts.q) }), body: json(opts.data) as never }) });
    });
  g_release_flags.command("create")
    .description("Create a feature gate")
    .argument("<name>", "Stable gate key used by SDKs (`Shipeasy.checkGate(user, '<name>')`). Single segment or `folder.name`. Lowercase letters, digits, `_` or `-`; max 128 chars. Immutable after create — rename = delete + recreate.")
    .option("--type <value>", "Gate kind. `targeting` (default) is a normal flag with the full builder. `holdout` is a **restricted** flag — only a public rollout % and a whitelist are allowed; attribute rules and a gatekeeper stack are rejected. Used as an experiment's `holdout_gate`.")
    .option("--enabled <value>", "Master switch. Defaults to `true`. Set `false` to create the gate disabled (evaluates to `false` regardless of rules/rollout); flip on via `POST /{id}/enable` or PATCH.")
    .option("--rollout-pct <value>", "Initial rollout in **basis points** (0–10000 = 0%–100%) — `100` here means **1%**, not 100%. Use `rollout_percent` (0–100) below if you'd rather think in percent. Use `0` to create the gate dark and ramp via PATCH after deploy validation.")
    .option("--rollout-percent <value>", "Initial rollout as a **percentage** (0–100, fractional ok). Friendlier alias for `rollout_pct`; converted internally to basis points (e.g. `100` here = 10000 bp = 100%). If both `rollout_pct` and `rollout_percent` are set, `rollout_percent` wins.")
    .option("--rules <value>", "Targeting predicates. AND-combined. If non-empty, the gate returns `true` only for callers that satisfy every rule **and** fall under `rollout_pct`.")
    .option("--salt <value>", "Hash salt for percentage bucketing. Auto-generated if omitted. Provide explicitly to keep a gate's buckets stable across delete/recreate. **Immutable after create** — there is no PATCH for `salt` because changing it would re-bucket every caller.")
    .option("--stack <value>", "Optional gatekeeper stack. When provided, takes precedence over `rules` + `rollout_pct` at evaluation time. Omit (or pass `null`) for a flat gate.")
    .option("--title <value>", "Human-readable title shown in the dashboard. Free-form, no key format constraint.")
    .option("--description <value>", "Long-form description / runbook. Markdown is rendered in the dashboard.")
    .option("--folder <value>", "Optional folder name grouping items in the dashboard. Alphanumeric, `_` or `-` (no `/`). Part of the SDK lookup key (`<folder>/<name>`).")
    .option("--group <value>", "Group label for dashboard organisation (e.g. team or product area).")
    .option("--owner-email <value>", "Owner contact. Displayed verbatim; not used for auth.")
    .action(async (name, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createGate({ client, body: clean({ name: name, type: str(opts.type), enabled: bool(opts.enabled), rollout_pct: num(opts.rolloutPct), rollout_percent: num(opts.rolloutPercent), rules: json(opts.rules), salt: str(opts.salt), stack: json(opts.stack), title: str(opts.title), description: str(opts.description), folder: strOrNull(opts.folder), group: str(opts.group), owner_email: str(opts.ownerEmail) }) }) });
    });
  g_release_flags.command("get")
    .description("Get one gate")
    .argument("<id>", "Stable opaque gate id (`gat_…`) or the gate's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getGate({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_flags.command("update")
    .description("Update a feature gate")
    .argument("<id>", "Stable opaque gate id (`gat_…`) or the gate's `name`.")
    .option("--type <value>", "Gate kind. Switching to `holdout` requires the gate carry only a public rollout % + whitelist (attribute rules / stack are rejected).")
    .option("--rollout-pct <value>", "New rollout in **basis points** (0–10000 = 0%–100%) — `100` here means **1%**. Use `rollout_percent` (0–100) below for percent. Omit both to leave unchanged.")
    .option("--rollout-percent <value>", "New rollout as a **percentage** (0–100). Friendlier alias for `rollout_pct`; converted internally. Wins over `rollout_pct` if both are supplied. Omit both to leave unchanged.")
    .option("--rules <value>", "Replaces the rule list wholesale. To add a value to an `in` rule, send the full new `rules` array with the augmented `value` (e.g. previous `['US','CA']` → `['US','CA','GB']`).")
    .option("--enabled <value>", "Master switch. `false` makes the gate evaluate to `false` for every caller regardless of `rollout_pct`, `rules`, or `stack` — use as kill switch.")
    .option("--stack <value>", "Replaces the gatekeeper stack wholesale. Send `null` to revert to flat `rules` + `rollout_pct` evaluation.")
    .option("--title <value>", "Human-readable title shown in the dashboard. Free-form, no key format constraint.")
    .option("--description <value>", "Long-form description / runbook. Markdown is rendered in the dashboard.")
    .option("--folder <value>", "Optional folder name grouping items in the dashboard. Alphanumeric, `_` or `-` (no `/`). Part of the SDK lookup key (`<folder>/<name>`).")
    .option("--group <value>", "Group label for dashboard organisation (e.g. team or product area).")
    .option("--owner-email <value>", "Owner contact. Displayed verbatim; not used for auth.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateGate({ client, path: { id: id }, body: clean({ type: str(opts.type), rollout_pct: num(opts.rolloutPct), rollout_percent: num(opts.rolloutPercent), rules: json(opts.rules), enabled: bool(opts.enabled), stack: json(opts.stack), title: str(opts.title), description: str(opts.description), folder: strOrNull(opts.folder), group: str(opts.group), owner_email: str(opts.ownerEmail) }) }) });
    });
  g_release_flags.command("archive")
    .description("Delete a feature gate")
    .argument("<id>", "Stable opaque gate id (`gat_…`) or the gate's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.deleteGate({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_flags.command("enable")
    .description("Enable a gate")
    .argument("<id>", "Stable opaque gate id (`gat_…`) or the gate's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.enableGate({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_flags.command("disable")
    .description("Disable a gate")
    .argument("<id>", "Stable opaque gate id (`gat_…`) or the gate's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.disableGate({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_flags.command("activity")
    .description("List gate activity")
    .argument("<id>", "Stable opaque gate id (`gat_…`) or the gate's `name`.")
    .option("--limit <value>", "Max rows to return (1–100). Defaults to 20.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listGateActivity({ client, path: { id: id }, query: clean({ limit: num(opts.limit) }), body: json(opts.data) as never }) });
    });
  g_release_flags.command("whitelist")
    .description("Read a gate's whitelist")
    .argument("<id>", "Stable opaque gate id (`gat_…`) or the gate's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getGateWhitelist({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_flags.command("whitelist-add")
    .description("Add entries to a gate's whitelist")
    .argument("<id>", "Stable opaque gate id (`gat_…`) or the gate's `name`.")
    .option("--attr <value>", "Identity attribute to match on. Only honoured when the gate has no whitelist yet (this call creates it); passing an attribute that disagrees with an existing whitelist is a 409 rather than a silent re-key of the entries already there.")
    .option("--entries <value>", "Identities to admit. Already-listed entries are skipped, so the call is idempotent.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.addToGateWhitelist({ client, path: { id: id }, body: clean({ attr: str(opts.attr), entries: json(opts.entries) }) }) });
    });
  g_release_flags.command("whitelist-set")
    .description("Replace a gate's whitelist")
    .argument("<id>", "Stable opaque gate id (`gat_…`) or the gate's `name`.")
    .option("--attr <value>", "Identity attribute to match on. Defaults to the whitelist's current attribute, or `email` when the gate has no whitelist yet.")
    .option("--entries <value>", "The complete whitelist after the call. Pass `[]` to remove the whitelist from the gate entirely.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.setGateWhitelist({ client, path: { id: id }, body: clean({ attr: str(opts.attr), entries: json(opts.entries) }) }) });
    });
  g_release_flags.command("whitelist-remove")
    .description("Remove entries from a gate's whitelist")
    .argument("<id>", "Stable opaque gate id (`gat_…`) or the gate's `name`.")
    .option("--entries <value>", "Identities to stop admitting. Entries that aren't listed are skipped, so the call is idempotent.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.removeFromGateWhitelist({ client, path: { id: id }, body: clean({ entries: json(opts.entries) }) }) });
    });
  g_release_killswitch.command("list")
    .description("List killswitches")
    .option("--limit <value>", "Page size (1–500). Defaults to 100.")
    .option("--cursor <value>", "Opaque cursor returned in the previous page's `next_cursor`. Omit for the first page.")
    .option("--q <value>", "Case-insensitive substring filter across the resource's human-readable text columns (e.g. `name`, `title`, `description`). OR-matched across those columns; omit to return everything.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listKillswitches({ client, query: clean({ limit: num(opts.limit), cursor: str(opts.cursor), q: str(opts.q) }), body: json(opts.data) as never }) });
    });
  g_release_killswitch.command("create")
    .description("Create a killswitch")
    .argument("<name>", "Stable config/killswitch key in `folder.name` form (two lowercase segments separated by a dot, e.g. `pricing.tiers`). Immutable after create.")
    .option("--description <value>", "Optional free-form description shown in the dashboard. Max 512 chars.")
    .option("--folder <value>", "Optional folder name grouping items in the dashboard. Alphanumeric, `_` or `-` (no `/`). Part of the SDK lookup key (`<folder>/<name>`).")
    .option("--value <value>", "Default value applied to every env at creation. Defaults to `false`. Use `true` to ship the killswitch pre-tripped.")
    .option("--switches <value>", "Initial per-switch overrides applied to every env. Empty/omitted leaves the killswitch with only the flat `value`.")
    .action(async (name, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createKillswitch({ client, body: clean({ name: name, description: str(opts.description), folder: strOrNull(opts.folder), value: bool(opts.value), switches: json(opts.switches) }) }) });
    });
  g_release_killswitch.command("get")
    .description("Get one killswitch")
    .argument("<id>", "Stable opaque killswitch id (`ksw_…`) or the killswitch's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getKillswitch({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_killswitch.command("update")
    .description("Update a killswitch")
    .argument("<id>", "Stable opaque killswitch id (`ksw_…`) or the killswitch's `name`.")
    .option("--description <value>", "New description, or `null` to clear it. Max 512 chars.")
    .option("--folder <value>", "Optional folder name grouping items in the dashboard. Alphanumeric, `_` or `-` (no `/`). Part of the SDK lookup key (`<folder>/<name>`).")
    .option("--value <value>", "Flat value applied to every env. Publishes a new version per env when set. Omit to leave values unchanged.")
    .option("--switches <value>", "Replace the switches map wholesale on every env. To edit a single entry on a single env use `PUT /{id}/switch` instead.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateKillswitch({ client, path: { id: id }, body: clean({ description: strOrNull(opts.description), folder: strOrNull(opts.folder), value: bool(opts.value), switches: json(opts.switches) }) }) });
    });
  g_release_killswitch.command("archive")
    .description("Delete a killswitch")
    .argument("<id>", "Stable opaque killswitch id (`ksw_…`) or the killswitch's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.deleteKillswitch({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_killswitch.command("set")
    .description("Set one switch entry")
    .argument("<id>", "Stable opaque killswitch id (`ksw_…`) or the killswitch's `name`.")
    .option("--env <value>", "Target environment. One of the project's configured envs (`dev`, `staging`, `prod`).")
    .option("--switch-key <value>", "Switch key to set.")
    .option("--value <value>", "New boolean value for this `switchKey` on this `env`.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.setKillswitchSwitch({ client, path: { id: id }, body: clean({ env: str(opts.env), switchKey: str(opts.switchKey), value: bool(opts.value) }) }) });
    });
  g_release_killswitch.command("unset")
    .description("Remove one switch entry")
    .argument("<id>", "Stable opaque killswitch id (`ksw_…`) or the killswitch's `name`.")
    .option("--env <value>", "Target environment. One of the project's configured envs (`dev`, `staging`, `prod`).")
    .option("--switch-key <value>", "Switch key to remove.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.unsetKillswitchSwitch({ client, path: { id: id }, body: clean({ env: str(opts.env), switchKey: str(opts.switchKey) }) }) });
    });
  g_release_killswitch.command("set-value")
    .description("Set the flat value on one env")
    .argument("<id>", "Stable opaque killswitch id (`ksw_…`) or the killswitch's `name`.")
    .option("--env <value>", "Target environment. One of the project's configured envs (`dev`, `staging`, `prod`).")
    .option("--value <value>", "Flat boolean to publish on `env`. Publishes a new version on that env only.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.setKillswitchValue({ client, path: { id: id }, body: clean({ env: str(opts.env), value: bool(opts.value) }) }) });
    });
  g_release_killswitch.command("toggle")
    .description("Toggle a killswitch or one of its switches")
    .argument("<id>", "Stable opaque killswitch id (`ksw_…`) or the killswitch's `name`.")
    .option("--switch-key <value>", "Which target to flip. Omit (or `null`) to flip the killswitch's own flat `value`; name a switch key to flip that nested sub-switch instead, creating the entry if it doesn't exist yet.")
    .option("--value <value>", "The value to publish. Omit (or `null`) to flip whatever is stored now — read-modify-write in one call. Pass an explicit `true`/`false` to make the call idempotent, so a retry can't undo the first attempt.")
    .option("--env <value>", "Environment to publish on. Defaults to `prod` — the environment an incident response means when it says \"kill it\".")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.toggleKillswitch({ client, path: { id: id }, body: clean({ switchKey: strOrNull(opts.switchKey), value: bool(opts.value), env: str(opts.env) }) }) });
    });
  g_trails_items.command("add")
    .description("Put an existing item on a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--item <value>", "The queue item to put on the trail (number or id). An item is on at most one trail.")
    .option("--milestone-id <value>", "The milestone to put the item in (`TrailMilestone.id`). Omitted, the item is in no milestone.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.addTrailItem({ client, path: { handle: handle }, body: clean({ item: str(opts.item), milestoneId: str(opts.milestoneId) }) }) });
    });
  g_trails_items.command("move")
    .description("Move an item to a milestone")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<itemHandle>", "The queue item's per-project number (e.g. `42`) or its full id.")
    .option("--milestone-id <value>", "The milestone to move the item into (`TrailMilestone.id`), or `null` to take it out of every milestone.")
    .action(async (handle, itemHandle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.moveTrailItem({ client, path: { handle: handle, itemHandle: itemHandle }, body: clean({ milestoneId: strOrNull(opts.milestoneId) }) }) });
    });
  g_trails_items.command("remove")
    .description("Take an item off a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<itemHandle>", "The queue item's per-project number (e.g. `42`) or its full id.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, itemHandle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.removeTrailItem({ client, path: { handle: handle, itemHandle: itemHandle }, body: json(opts.data) as never }) });
    });
  g_trails_marketing.command("list")
    .description("List a trail's marketing assets")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listTrailMarketingAssets({ client, path: { handle: handle }, body: json(opts.data) as never }) });
    });
  g_trails_marketing.command("create")
    .description("Draft a marketing asset")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--channel <value>", "The plan channel the asset belongs to. `email` makes an email asset, `ads` an ad, every other channel a post. `in_app` and `other` stay tracked items and have no asset.")
    .option("--item-id <value>", "The trail's marketing item this asset belongs to — its number or id. Omitted, the asset belongs to the trail only.")
    .option("--timing <value>", "When it may go out — `before_release` (the default), `at_release`, `at_full_rollout`, `after_goal`, or a milestone's name.")
    .option("--content <value>", "The asset's content, typed by kind:")
    .option("--audience <value>", "Email only — who it goes to.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createTrailMarketingAsset({ client, path: { handle: handle }, body: clean({ channel: str(opts.channel), itemId: strOrNull(opts.itemId), timing: str(opts.timing), content: json(opts.content), audience: json(opts.audience) }) }) });
    });
  g_trails_marketing.command("get")
    .description("Show a marketing asset")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<assetId>", "The marketing asset's id (`TrailMarketingAsset.id`).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, assetId, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getTrailMarketingAsset({ client, path: { handle: handle, assetId: assetId }, body: json(opts.data) as never }) });
    });
  g_trails_marketing.command("update")
    .description("Edit a marketing asset")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<assetId>", "The marketing asset's id (`TrailMarketingAsset.id`).")
    .option("--timing <value>", "When it may go out.")
    .option("--content <value>", "The asset's content, typed by kind:")
    .option("--audience <value>", "Email only — who it goes to.")
    .action(async (handle, assetId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateTrailMarketingAsset({ client, path: { handle: handle, assetId: assetId }, body: clean({ timing: str(opts.timing), content: json(opts.content), audience: json(opts.audience) }) }) });
    });
  g_trails_marketing.command("submit")
    .description("Submit a marketing asset for review")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<assetId>", "The marketing asset's id (`TrailMarketingAsset.id`).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, assetId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.submitTrailMarketingAsset({ client, path: { handle: handle, assetId: assetId }, body: json(opts.data) as never }) });
    });
  g_trails_marketing.command("request-changes")
    .description("Ask for changes to a marketing asset")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<assetId>", "The marketing asset's id (`TrailMarketingAsset.id`).")
    .option("--reason <value>", "What needs to change, posted on the trail's timeline.")
    .action(async (handle, assetId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.requestTrailMarketingChanges({ client, path: { handle: handle, assetId: assetId }, body: clean({ reason: str(opts.reason) }) }) });
    });
  g_trails_marketing.command("approve")
    .description("Approve a marketing asset")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<assetId>", "The marketing asset's id (`TrailMarketingAsset.id`).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, assetId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.approveTrailMarketingAsset({ client, path: { handle: handle, assetId: assetId }, body: json(opts.data) as never }) });
    });
  g_trails_marketing.command("cancel")
    .description("Cancel a marketing asset")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<assetId>", "The marketing asset's id (`TrailMarketingAsset.id`).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, assetId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.cancelTrailMarketingAsset({ client, path: { handle: handle, assetId: assetId }, body: json(opts.data) as never }) });
    });
  g_trails_marketing.command("deliver")
    .description("Deliver a marketing asset now")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<assetId>", "The marketing asset's id (`TrailMarketingAsset.id`).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, assetId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.deliverTrailMarketingAsset({ client, path: { handle: handle, assetId: assetId }, body: json(opts.data) as never }) });
    });
  g_trails_marketing.command("mark-delivered")
    .description("Mark a marketing asset delivered")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<assetId>", "The marketing asset's id (`TrailMarketingAsset.id`).")
    .option("--post-url <value>", "The live post's URL.")
    .option("--campaign-url <value>", "The ad campaign's URL.")
    .option("--budget <value>", "The budget actually set on the launched campaign, as the platform shows it (e.g. `$500 total` or `$40/day`). Required for an ad.")
    .action(async (handle, assetId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.markTrailMarketingDelivered({ client, path: { handle: handle, assetId: assetId }, body: clean({ postUrl: str(opts.postUrl), campaignUrl: str(opts.campaignUrl), budget: str(opts.budget) }) }) });
    });
  g_trails_marketing.command("preview")
    .description("Preview a marketing asset")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<assetId>", "The marketing asset's id (`TrailMarketingAsset.id`).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, assetId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.previewTrailMarketingAsset({ client, path: { handle: handle, assetId: assetId }, body: json(opts.data) as never }) });
    });
  g_trails_marketing.command("results")
    .description("Read each delivered asset's results")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listTrailMarketingResults({ client, path: { handle: handle }, body: json(opts.data) as never }) });
    });
  g_trails_marketing_lists.command("list")
    .description("List contact lists")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listMarketingLists({ client, body: json(opts.data) as never }) });
    });
  g_trails_marketing_lists.command("upload")
    .description("Upload a contact list")
    .argument("<name>", "The list's name.")
    .option("--csv <value>", "A CSV upload or a pasted block of addresses.")
    .option("--contacts <value>", "The addresses, already split.")
    .option("--attestation <value>", "The uploader's statement that every address consented to marketing email from this project.")
    .action(async (name, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createMarketingList({ client, body: clean({ name: name, csv: str(opts.csv), contacts: json(opts.contacts), attestation: json(opts.attestation) }) }) });
    });
  g_trails_marketing_lists.command("archive")
    .description("Archive a contact list")
    .argument("<listId>", "The contact list's id (`MarketingList.id`).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (listId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.archiveMarketingList({ client, path: { listId: listId }, body: json(opts.data) as never }) });
    });
  g_trails_marketing_media.command("list")
    .description("List a trail's marketing media")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listTrailMarketingMedia({ client, path: { handle: handle }, body: json(opts.data) as never }) });
    });
  g_trails_marketing_media.command("upload")
    .description("Add an image or a video to a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--content-base64 <value>", "The file bytes, base64-encoded (a bare string or a `data:<mime>;base64,` URI). Pass this or `url`, not both.")
    .option("--url <value>", "A public https URL for the server to fetch the file from (no IP literals or internal hosts; max 25 MiB). Pass this or `contentBase64`, not both.")
    .option("--filename <value>", "File name, e.g. `launch-hero.png`. Defaults to the last segment of `url`, else `file`.")
    .option("--mime-type <value>", "Media type, e.g. `image/png`. Defaults from the data URI, the fetched response, or the filename extension.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createTrailMarketingMedia({ client, path: { handle: handle }, body: clean({ contentBase64: str(opts.contentBase64), url: str(opts.url), filename: str(opts.filename), mimeType: str(opts.mimeType) }) }) });
    });
  g_trails_marketing_media.command("archive")
    .description("Archive a trail's marketing media")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<mediaId>", "The media's id (`TrailMarketingMedia.id`).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, mediaId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.archiveTrailMarketingMedia({ client, path: { handle: handle, mediaId: mediaId }, body: json(opts.data) as never }) });
    });
  g_trails_marketing_media.command("generations")
    .description("List a trail's media generations")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listTrailMarketingGenerations({ client, path: { handle: handle }, body: json(opts.data) as never }) });
    });
  g_trails_marketing_media.command("generate")
    .description("Generate an image or a video for a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--kind <value>", "What the file is, decided by its real type and never by the name it came with.")
    .option("--prompt <value>", "What to make. For a video that starts from `imageUrl`, describe the motion and the camera.")
    .option("--image-url <value>", "A public https picture to start from — a `TrailMarketingMedia.url` works. For a video it is the first frame, and picks an image-to-video model when no `model` is named.")
    .option("--aspect-ratio <value>", "Width to height, e.g. `16:9`, `9:16`, `1:1`. The model refuses a ratio it does not make.")
    .option("--duration-seconds <value>", "Video only — length in whole seconds. Longer costs more; the model has its own minimum and maximum.")
    .option("--model <value>", "The generator's endpoint id, to use a specific model. Omit it for the default — `meta/muse-image-2.0/text-to-image` for an image, `meta/muse-video-2.0/text-to-video` for a video, `kling-video/v4.5-preview/image-to-video` for a video with `imageUrl`.")
    .option("--input <value>", "Extra parameters of the chosen model, passed to it as they are (e.g. `{\"resolution\":\"480p\"}`). `prompt`, `imageUrl`, `aspectRatio` and `durationSeconds` above win over the same parameter here.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createTrailMarketingGeneration({ client, path: { handle: handle }, body: clean({ kind: str(opts.kind), prompt: str(opts.prompt), imageUrl: str(opts.imageUrl), aspectRatio: str(opts.aspectRatio), durationSeconds: num(opts.durationSeconds), model: str(opts.model), input: json(opts.input) }) }) });
    });
  g_trails_marketing_media.command("generation")
    .description("Get a media generation")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<generationId>", "The generation's id (`TrailMarketingGeneration.id`).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, generationId, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getTrailMarketingGeneration({ client, path: { handle: handle, generationId: generationId }, body: json(opts.data) as never }) });
    });
  g_trails_marketing_media.command("generator")
    .description("Get the project's media generator")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getMarketingGenerator({ client, body: json(opts.data) as never }) });
    });
  g_trails_milestones.command("add")
    .description("Add a milestone to a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<name>", "The milestone's name.")
    .option("--description <value>", "What the milestone delivers, or `null`.")
    .option("--target-date <value>", "The calendar day it is meant to be done by (`YYYY-MM-DD`), or `null`.")
    .option("--position <value>", "Where to put it in the trail's order, from `0`; the milestones at and after it move down one. Omitted, it goes last.")
    .action(async (handle, name, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createTrailMilestone({ client, path: { handle: handle }, body: clean({ name: name, description: strOrNull(opts.description), targetDate: strOrNull(opts.targetDate), position: num(opts.position) }) }) });
    });
  g_trails_milestones.command("update")
    .description("Change a milestone")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<milestoneId>", "The milestone's id (`TrailMilestone.id`).")
    .option("--name <value>", "The milestone's name.")
    .option("--description <value>", "What the milestone delivers; `null` clears it.")
    .option("--target-date <value>", "The calendar day it is meant to be done by (`YYYY-MM-DD`); `null` clears it.")
    .option("--position <value>", "Move it to this place in the trail's order, from `0`; the others shift to make room.")
    .action(async (handle, milestoneId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateTrailMilestone({ client, path: { handle: handle, milestoneId: milestoneId }, body: clean({ name: str(opts.name), description: strOrNull(opts.description), targetDate: strOrNull(opts.targetDate), position: num(opts.position) }) }) });
    });
  g_trails_milestones.command("remove")
    .description("Remove a milestone from a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<milestoneId>", "The milestone's id (`TrailMilestone.id`).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, milestoneId, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.removeTrailMilestone({ client, path: { handle: handle, milestoneId: milestoneId }, body: json(opts.data) as never }) });
    });
  g_trails_resources.command("list")
    .description("List a trail's resources")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listTrailResources({ client, path: { handle: handle }, body: json(opts.data) as never }) });
    });
  g_trails_resources.command("add")
    .description("Link a resource to a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .option("--kind <value>", "The product entities a trail can ship or depend on. `gate` is a feature flag.")
    .option("--resource-key <value>", "The entity's key (a gate or metric name, an experiment name, an i18n key). It must exist.")
    .option("--role <value>", "What a resource is for on the trail — `ships_behind` (the flag the code ships behind), `rollback` (the kill switch that undoes it), `measures` (the experiment or metric that judges it), `guards` (an alert rule that watches it), `copy` (an i18n key it adds) or `touched` (anything else). The release gates and the release phase read these.")
    .action(async (handle, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.addTrailResource({ client, path: { handle: handle }, body: clean({ kind: str(opts.kind), resourceKey: str(opts.resourceKey), role: str(opts.role) }) }) });
    });
  g_trails_resources.command("remove")
    .description("Unlink a resource from a trail")
    .argument("<handle>", "The trail's handle (`T-12`) or its id.")
    .argument("<id>", "The trail's link to the resource (`TrailResource.id`), not the entity's own id.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (handle, id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.removeTrailResource({ client, path: { handle: handle, id: id }, body: json(opts.data) as never }) });
    });
  g_release_experiments_universes.command("list")
    .description("List universes")
    .option("--limit <value>", "Page size (1–500). Defaults to 100.")
    .option("--cursor <value>", "Opaque cursor returned in the previous page's `next_cursor`. Omit for the first page.")
    .option("--q <value>", "Case-insensitive substring filter across the resource's human-readable text columns (e.g. `name`, `title`, `description`). OR-matched across those columns; omit to return everything.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listUniverses({ client, query: clean({ limit: num(opts.limit), cursor: str(opts.cursor), q: str(opts.q) }), body: json(opts.data) as never }) });
    });
  g_release_experiments_universes.command("create")
    .description("Create a universe")
    .argument("<name>", "Stable universe key. Single segment or `folder.name`. Lowercase letters, digits, `_` or `-`; max 128 chars. Immutable after create.")
    .option("--folder <value>", "Optional folder name grouping items in the dashboard. Alphanumeric, `_` or `-` (no `/`). Part of the SDK lookup key (`<folder>/<name>`).")
    .option("--description <value>", "Human-readable blurb shown in the universe picker/hovercard.")
    .option("--unit-type <value>", "Unit of randomisation. Typically `user_id`. Use `account_id` to keep whole accounts in the same group across an experiment.")
    .option("--holdout-range <value>", "Inclusive `[lo, hi]` bucket range (0–9999) reserved as the **holdout** — callers hashed into this slice are excluded from every experiment in the universe. `null` disables the holdout. Pro plan or higher required.")
    .option("--recommended-headroom <value>", "Basis points of reserved headroom seeded into each new experiment created in this universe (0 = none). Lets variants be appended into a running experiment without reshuffling.")
    .option("--param-schema <value>", "The universe-owned config schema — an ordered `{ name, type, default }[]`. Experiments may only override values per variant, never add fields. `null` starts an empty schema.")
    .action(async (name, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createUniverse({ client, body: clean({ name: name, folder: strOrNull(opts.folder), description: strOrNull(opts.description), unit_type: str(opts.unitType), holdout_range: json(opts.holdoutRange), recommended_headroom: num(opts.recommendedHeadroom), param_schema: json(opts.paramSchema) }) }) });
    });
  g_release_experiments_universes.command("update")
    .description("Update a universe")
    .argument("<id>", "Stable opaque universe id (`uni_…`) or the universe's `name`.")
    .option("--folder <value>", "Optional folder name grouping items in the dashboard. Alphanumeric, `_` or `-` (no `/`). Part of the SDK lookup key (`<folder>/<name>`).")
    .option("--description <value>", "Human-readable blurb shown in the universe picker/hovercard.")
    .option("--holdout-range <value>", "Inclusive `[lo, hi]` bucket range (0–9999) reserved as the **holdout** — callers hashed into this slice are excluded from every experiment in the universe. `null` disables the holdout. Pro plan or higher required.")
    .option("--recommended-headroom <value>", "Basis points of reserved headroom seeded into new experiments in this universe.")
    .option("--param-schema <value>", "Replace the universe config schema. Additive changes + default edits are always allowed; removing a param a running experiment overrides is rejected (deprecate-only).")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateUniverse({ client, path: { id: id }, body: clean({ folder: strOrNull(opts.folder), description: strOrNull(opts.description), holdout_range: json(opts.holdoutRange), recommended_headroom: num(opts.recommendedHeadroom), param_schema: json(opts.paramSchema) }) }) });
    });
  g_release_experiments_universes.command("archive")
    .description("Delete a universe")
    .argument("<id>", "Stable opaque universe id (`uni_…`) or the universe's `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.deleteUniverse({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_flags_attributes.command("list")
    .description("List targeting attributes")
    .option("--q <value>", "Case-insensitive substring filter across the resource's human-readable text columns (e.g. `name`, `title`, `description`). OR-matched across those columns; omit to return everything.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listAttributes({ client, query: clean({ q: str(opts.q) }), body: json(opts.data) as never }) });
    });
  g_release_flags_attributes.command("create")
    .description("Declare a targeting attribute")
    .argument("<name>", "Attribute key (lowercase alphanumeric start, then letters/digits/`_`/`-`; max 64 chars). Immutable after create.")
    .option("--type <value>", "Declared value type of a targeting attribute.")
    .option("--enum-values <value>", "Allowed values when `type` is `enum` (required in that case — 422 otherwise); `null` for non-enum types.")
    .option("--required <value>", "Whether the attribute must be present on the evaluation context.")
    .option("--description <value>", "Optional human note shown in the dashboard.")
    .option("--sdk-path <value>", "Optional dotted path the SDK reads the value from.")
    .action(async (name, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createAttribute({ client, body: clean({ name: name, type: str(opts.type), enum_values: json(opts.enumValues), required: bool(opts.required), description: str(opts.description), sdk_path: str(opts.sdkPath) }) }) });
    });
  g_release_flags_attributes.command("get")
    .description("Get a targeting attribute")
    .argument("<id>", "The attribute id.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getAttribute({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_flags_attributes.command("update")
    .description("Update a targeting attribute")
    .argument("<id>", "The attribute id.")
    .option("--type <value>", "Declared value type of a targeting attribute.")
    .option("--enum-values <value>", "Replacement allowed values (for `enum`), or `null` to clear.")
    .option("--required <value>", "Whether the attribute must be present on the evaluation context.")
    .option("--description <value>", "Optional human note shown in the dashboard.")
    .option("--sdk-path <value>", "Optional dotted path the SDK reads the value from.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateAttribute({ client, path: { id: id }, body: clean({ type: str(opts.type), enum_values: json(opts.enumValues), required: bool(opts.required), description: str(opts.description), sdk_path: str(opts.sdkPath) }) }) });
    });
  g_release_flags_attributes.command("archive")
    .description("Archive a targeting attribute")
    .argument("<id>", "The attribute id.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.deleteAttribute({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_flags_templates.command("list")
    .description("List gate templates")
    .option("--q <value>", "Case-insensitive substring filter across the resource's human-readable text columns (e.g. `name`, `title`, `description`). OR-matched across those columns; omit to return everything.")
    .option("--query <value>", "Deprecated alias for `q`, kept working for one release. Prefer `q`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.listGateTemplates({ client, query: clean({ q: str(opts.q), query: str(opts.query) }), body: json(opts.data) as never }) });
    });
  g_release_flags_templates.command("create")
    .description("Create a gate template")
    .argument("<name>", "Human label. Unique per project.")
    .option("--description <value>", "One-liner shown in pickers and matched by the list `query` filter.")
    .option("--category <value>", "")
    .option("--icon-key <value>", "Display-only icon hint.")
    .option("--auto <value>", "Mark the attribute as request-derived (resolved at the SDK edge).")
    .option("--rules <value>", "The rule definition captured by the template.")
    .action(async (name, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.createGateTemplate({ client, body: clean({ name: name, description: str(opts.description), category: str(opts.category), icon_key: str(opts.iconKey), auto: bool(opts.auto), rules: json(opts.rules) }) }) });
    });
  g_release_flags_templates.command("get")
    .description("Get one gate template")
    .argument("<id>", "Built-in slug (`country`) or customer template id (`gtpl_…`).")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: false, invoke: (client) => api.getGateTemplate({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
  g_release_flags_templates.command("update")
    .description("Update a gate template")
    .argument("<id>", "Customer template id (`gtpl_…`) or its `name`.")
    .option("--name <value>", "")
    .option("--description <value>", "")
    .option("--category <value>", "")
    .option("--icon-key <value>", "")
    .option("--auto <value>", "")
    .option("--rules <value>", "")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.updateGateTemplate({ client, path: { id: id }, body: clean({ name: str(opts.name), description: str(opts.description), category: str(opts.category), icon_key: strOrNull(opts.iconKey), auto: bool(opts.auto), rules: json(opts.rules) }) }) });
    });
  g_release_flags_templates.command("archive")
    .description("Delete a gate template")
    .argument("<id>", "Customer template id (`gtpl_…`) or its `name`.")
    .option("--data <value>", "Request body as a JSON object.")
    .action(async (id, opts) => {
      await ctx.run({ mutates: true, invoke: (client) => api.deleteGateTemplate({ client, path: { id: id }, body: json(opts.data) as never }) });
    });
}
