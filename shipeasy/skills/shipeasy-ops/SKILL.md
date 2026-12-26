---
name: shipeasy-ops
description: Load this skill FIRST — before calling any ops MCP tool — whenever the task is to file, log, list, or triage a Shipeasy operational-inbox item — it carries the required list-first-to-dedup protocol (never file a bug without listing the queue first to check it isn't already there). Covers bug reports, feature requests, and auto-filed production-error/alert tickets. This skill OWNS both filing a single item AND reading/listing/triaging what is already open (a mutation-free "what's open" view belongs HERE). Trigger on "file/log/report a bug", "file this as a bug", "log that as a bug", "log a feature request", "bug report", "feature request", "feedback", "ops inbox", "what's open in the bug/feature queue", "what's in the queue", "show/list the open bugs", "triage the inbox". Filing one item or listing what's open is HERE; actually resolving items down one at a time (burn down, work the queue) is shipeasy-ops-work.
user-invocable: true
---

# Shipeasy ops — the operational inbox

The `feedback` module is **one unified queue** that mixes four sources into a
single table addressed by one set of `ops_*` tools: user-submitted **bug
reports** and **feature requests** (captured only through the in-browser
devtools overlay — `?se=1` / `?se_devtools=1` on a page that loads the devtools
`<script>`), plus auto-filed **production-error** and **alert** tickets.
Auto-filed error tickets originate from `see()` instrumentation in the app
(grammar → `shipeasy-see`).

This skill is a **router**: pick the use case, run the exact command. Every row
is one MCP tool (server registered) *or* the mirrored `shipeasy` CLI — prefer
the MCP tool when available; the two are interchangeable. Params are
self-documented (`shipeasy ops <cmd> --help` / the tool schema); only the
non-obvious flags are shown.

## Queue commands — what to run

| Use case | MCP tool | CLI |
| --- | --- | --- |
| File a bug | `ops_bug` | `shipeasy ops bug "<title>" --actual-result … --steps-to-reproduce … --page-url … [--tags ios,checkout]` |
| File a feature request | `ops_feature` | `shipeasy ops feature "<title>" --description … --use-case … [--tags …]` |
| List / filter the whole queue | `ops_list` | `shipeasy ops list [--type bug\|feature_request\|error\|alert\|all] [--status <status>\|unresolved\|all] [--limit N]` (default `unresolved` — no resolved/wont_fix) |
| Read one item | `ops_get` | `shipeasy ops get <handle>` (an agent's read also carries `brain` — the decisions and pitfalls tied to the item; `shipeasy-brain` skill) |
| Triage — set status / priority | `ops_update` | `shipeasy ops update <handle> --status <status> --priority <p>` |
| Edit an item's content | `ops_update` | `shipeasy ops update <handle> --title … --description … --actual-result …` |
| Link the fixing PR | `ops_link_pr` | `shipeasy ops link-pr <handle> --pr-number <n>` (errors/alerts need `--pr-url`) |
| Relate items — blocked by / blocking / duplicate of | `ops_links` | `shipeasy ops links <handle> --add-blocked-by 12,13 --duplicate-of 8` (`--remove-…` unlinks; `--duplicate-of null` clears) |
| Close / re-prioritise a linked group together | `ops_group` | `shipeasy ops group <handle> --status resolved` (any member; every linked item changes) |
| Escalate — raise a human-attention card | `ops_notify` | `shipeasy ops notify --title … --summary … --steps '[…]' --dedupe-key feedback:<n>` |

`<handle>` = the item's per-project `number` (e.g. `7`) **or** its full id — the
API resolves either.

## Filing a bug or feature — two steps

Both a terse "log that as a bug" and a detailed context dump follow the same two
steps, ending in the file call:

1. **`ops_list`** — scan the queue for the same issue (match on the described
   symptom). This is the dedup check. It lists unresolved items by default;
   pass `status: "all"` to also catch a matching resolved/wont_fix one.
2. **File the complete report** — `ops_bug` for a bug (or `ops_feature` for a
   feature request), with a full title + actual result + steps to reproduce +
   page URL. When step 1 surfaces a matching item, augment that one with
   `ops_update` and point the user to it; otherwise file the new one. If a
   duplicate slips in anyway, mark it with `ops_links` (`duplicateOf`) rather
   than leaving two open items.
   Label it with `tags` (tag names, e.g. `["ios", "checkout"]`): a name matching
   an existing project tag case-insensitively reuses it, any other creates one —
   so prefer the names `tags_list` already shows over new spellings.

A "can you log/file/report this as a bug" ask is a request to create the item,
so carry through to the `ops_bug` (or `ops_update`) write.

## Status — the convention the schema doesn't state

Working flow: `open → triaged → in_progress → ready_for_qa → resolved` (or
`wont_fix`). Set `ready_for_qa` once a fix lands; leave `resolved` for QA
sign-off in the dashboard and set it directly *only* when verified end-to-end.
`pending_approval` and `triage` are human-gated holding states — excluded from
`list --status all`, returned only when requested as that exact status, and
promoted to `open` by a human in the dashboard.

`backlog` is the "accepted, not now" shelf — parked the same way (excluded from
`unresolved`/`all`, never auto-launched to an agent), shown on the dashboard's
Backlog page instead of the ops board. Shelve an idea or a low-value item by
filing or updating it with `status: "backlog"`; `list --status backlog` reads
the shelf (e.g. "what's in the backlog?", "groom the backlog"); promote one by
setting it back to `open`. Grooming the shelf — setting priority, merging
duplicates, closing stale ideas `wont_fix` (ask first) — never needs a
promotion.
