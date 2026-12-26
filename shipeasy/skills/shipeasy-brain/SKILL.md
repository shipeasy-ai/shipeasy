---
name: shipeasy-brain
description: "Load this skill FIRST whenever the task touches what the team already knows or has decided — the Shipeasy project brain (decisions, pitfalls, conventions, concepts and facts, linked to every item, trail, PR, file, flag and metric). Use it to READ before changing something, to RECORD a decision a person just made, to TEACH what the work taught, and to seed or audit the brain. Trigger on: what did we decide about X, why is it done this way, why did we choose X, record this decision, remember that we chose, note that we decided, before I change X what should I know, what should I know about X, what does the brain know about X, teach the brain, remember this for the project, set up the brain, seed the brain, build our second brain, is the brain complete on X, fill gaps in the brain, brain coverage, brain status, knowledge graph. Reads go through ops_brain_brief and ops_brain_search, a decision through ops_brain_decide, lessons through ops_brain_ingest."
user-invocable: true
---

The project brain is the knowledge Shipeasy keeps per project that is not a
ticket: what the team decided and why, what breaks, how things are done here.
It grows from the work by itself (every item, trail, PR, file, flag and metric
is a note, linked the moment anything mentions it) and from three habits of
yours, in the order a piece of work meets them:

1. **Read the brief** before you design or change anything.
2. **Record a decision** the moment a person makes one.
3. **Teach** what the work taught before you close it out.

## Before you change anything — read the brief

`ops_brain_brief` (CLI `shipeasy ops brain brief`) returns the few notes worth
reading first, each with `because` — why it is there. Name what you are about
to touch, in whichever form you have:

- `ops_brain_brief { "item": "42" }` — an ops item (`T-12` for a trail). CLI:
  `shipeasy ops brain brief --item 42`.
- `ops_brain_brief { "paths": "apps/web/src/retry.ts,packages/billing" }` — the
  files or directories you will edit.
- `ops_brain_brief { "task": "retry failed card captures" }` — the task in words.

`ops_get` and `ops_ack` already carry the item's brief as `brain` — read it
there and call `ops_brain_brief` again once you know the files.

Then act on it:

- A `decision` is binding: it shows what was `chosen`, what was `rejected` and
  `why`. Build to it. If the work needs a different call, do not quietly
  override it — ask the person, naming the decision.
- A `pitfall` is a check your change must pass. A `convention` is how it is
  done here.
- Open a note before you rely on its headline: `ops_brain_get { "slug": "…",
  "item": "42" }` (CLI `shipeasy ops brain get <slug> --item 42`) — the body, a
  decision's full record, and every link in and out.

**Answering "what did we decide about X" / "why is it done this way".** Search:
`ops_brain_search { "q": "checkout retries", "type": "decision" }` (CLI
`shipeasy ops brain search "checkout retries" --type decision`). Each row
carries the matching line (`snippet`) and, on a decision, `decision` — chosen,
rejected, why, by. Drop `type` to get pitfalls and conventions too. Answer from
the notes, naming who decided and when; if nothing matches, say the brain has no
record — do not reconstruct a reason from the code.

## When a person decides — record it

The moment a person in your session makes a call between alternatives, record
it with `ops_brain_decide` (CLI `shipeasy ops brain decide "<title>"`). One
call, while the reason is still in front of you:

```
ops_brain_decide {
  "title": "Capture retries stop at 3",
  "chosen": "Retry 3 times with backoff",
  "question": "How many times should capture retry?",
  "rejected": [{ "label": "Retry until success", "why": "double charges" }, "No retry"],
  "why": "A fourth retry lands after the idempotency key expires",
  "by": "ada@example.com",
  "item": 42,
  "about": ["apps/web/src/retry.ts", "flag/checkout"]
}
```

```bash
shipeasy ops brain decide "Capture retries stop at 3" \
  --chosen "Retry 3 times with backoff" \
  --rejected "Retry until success" --rejected "No retry" \
  --why "A fourth retry lands after the idempotency key expires" \
  --by ada@example.com --item 42 --about apps/web/src/retry.ts
```

- `title` is the decision in one line. The same title again updates that
  decision; it never adds a second one.
- `rejected` and `why` are what make it worth keeping — a decision without a
  reason is flagged for a person to fill in. Use the decider's words.
- `by` is the person who decided, not you. `item` (or `trail`) is where it was
  made; `about` is what it concerns, so it is handed to whoever touches those
  files, flags or concepts next.
- A decision that replaces an earlier one names it in `supersedes`; the old one
  is kept as history.
- Check the answer: `action` is `created`, `updated` or `unchanged` (a person's
  own record stands — an agent never overwrites it), and `dropped` lists tags
  the project does not have.

**Counts as a decision:** a choice between alternatives ("ship A, not B"), a
constraint ("never auto-merge on Fridays"), a scope call ("out of scope for
this release"), a reversal of an earlier decision — said in chat, in a review,
or in reply to a question you asked in the session.

**Does not:** "no preference" or "you pick"; a routing answer ("send it to QA",
"close it"); a reply that is itself a question; a taste call about this one
diff (a variable name); and anything you chose yourself with nobody asked —
if that is durable, it is a convention or a pitfall: teach it.

**An answered `ops_questions_ask` question records itself.** The platform
writes the decision from the answer — do not call `ops_brain_decide` for it.

## When the work taught something — teach it

Before you close out, send what a later run needs with `ops_brain_ingest` (CLI
`shipeasy ops brain ingest`): a pitfall, a convention, how a component fits,
where the code lives. Lessons, not logs — "expiry checks in auth are inclusive,
compare with `<=`" is a note; "fixed the expiry bug" is not.

- Search first (`ops_brain_search`) and reuse the existing title, so you update
  that note instead of adding a second one.
- One subject per note, up to 20 notes a call, each with `extract: false` (you
  already wrote it; Shipeasy's model is not called or billed) and `source`
  (`seed:<your agent>`, or the item).
- `evidence: [{path, snippet}]` — a snippet copied **verbatim** from the default
  branch for every claim about code. Verified notes outrank hearsay and are
  re-checked when the file changes; what does not verify comes back in `dropped`.
- The text is markdown with markup: `# Title`, `type:: convention | pitfall |
  decision | concept | fact`, `summary:: <one line an agent can act on>`,
  `tags:: <the project's own tags>` (`tags_list` shows them; others are
  dropped), `key:: value` facts, typed links (`depends_on:: [[Billing
  service]]`, `supersedes:: [[Old decision]]`), and inline `[[Other note]]`,
  `@gate:<key>`, `@metric:<key>`, `#<item>` and backticked repo paths. A
  decision found in a document (an ADR) is `type:: decision` with `chosen::`,
  `question::`, `why::`, `by::` and one `rejected:: <label> — <why>` per
  alternative.

What you send is reconciled, not appended: a later claim wins over an earlier
one from the same kind of source, a weaker source never overwrites a stronger
one (a person > verified code > a merged PR > a ticket > text sent in), and
every rewrite keeps a revision. Re-sending an unchanged note is a no-op.

## Set up / seed the brain

1. `ops_brain_status` (CLI `shipeasy ops brain status`). Its `guide` is the
   seeding playbook with this project's coverage on top — follow it.
   `seeded: false` means almost no knowledge notes yet.
2. Read the repo's own knowledge before the code: README, `CLAUDE.md` /
   `AGENTS.md` / `.cursorrules`, CONTRIBUTING, `docs/`, design docs and ADRs,
   the workspace layout, CI and deploy config. Then the code those point at.
3. Write one note per durable subject and send them with `ops_brain_ingest` as
   above — search before naming each, evidence for every code claim. ADRs and
   recorded choices go in as `type:: decision` notes with their alternatives.
4. Finish with `ops_brain_status` and report the notes per type and anything
   that came back in `dropped`.

## Check a topic for completeness and fill the gaps

`ops_brain_coverage` with a `topic` (or a `slug`) returns `score` (0-100), the
notes in scope, and `gaps`, worst first: a subject other notes link to that
nobody wrote, a thin note, a note that names code but is not grounded in it,
code that changed under an anchor, a held claim, a contradiction, a stale note,
a missing kind of knowledge ("no pitfall about checkout yet"). `next` is the
worklist.

1. `ops_brain_coverage { "topic": "checkout" }`.
2. For each `next` entry, read what the repo or the work says and write or
   update that note with `ops_brain_ingest`, reusing the existing title so the
   gap closes on the same note.
3. Read coverage again. Stop when the score stops moving or `next` holds only
   what the repo cannot answer — ask a person about those instead of guessing.

Also: `ops_brain_graph` reads the neighbourhood of a note (everything two hops
from `item/42`), `ops_brain_sources` what the brain read and what extraction
cost. Editing a note by hand, settling a held claim and reverting a rewrite are
done in the dashboard, not by agents.
