import type { EnvConfig } from "./prepare-env.js";

/**
 * Outcome verification: after a run, query the admin API and confirm the
 * resources the flow was supposed to create actually exist. This is a stronger
 * signal than tool calls — the agent might reach the right end state via a
 * slightly different tool path, and conversely a tool call can be attempted but
 * fail server-side. "Did the experiment/metric/event actually get created?" is
 * what we ultimately care about.
 */
export type StateType =
  | "events" | "metrics" | "experiments" | "flags" | "killswitches" | "alerts" | "ops" | "brain";

/** admin API list endpoint per resource type (flags are "gates" internally). */
const ENDPOINT: Record<StateType, string> = {
  events: "events",
  metrics: "metrics",
  experiments: "experiments",
  flags: "gates",
  killswitches: "killswitches",
  alerts: "alert-rules",
  ops: "ops",
  // The project brain's notes, newest first (a search with no query). Stubs and
  // merged notes are left out by the endpoint itself — neither is knowledge.
  brain: "brain/notes?limit=100",
};

/** Per type, name-substrings that must exist after the run (case-insensitive). */
export type ExpectState = Partial<Record<StateType, string[]>>;

/** type → the resource names currently on the server. */
export type StateSnapshot = Partial<Record<StateType, string[]>>;

export interface StateResult {
  pass: boolean;
  /** Human-readable per-needle outcome for the report. */
  detail: string;
}

async function fetchNames(cfg: EnvConfig, type: StateType): Promise<string[]> {
  const url = `${cfg.baseUrl.replace(/\/$/, "")}/api/admin/${ENDPOINT[type]}`;
  // Retry transient failures — a local Next.js dev server recompiling under the
  // load of a just-finished agent run drops the odd connection (TypeError:
  // fetch failed). A read this cheap should not fail the whole outcome check.
  const res = await withRetry(() =>
    fetch(url, { headers: { "X-SDK-Key": cfg.token, "X-Project-Id": cfg.projectId } }),
  );
  if (!res.ok) return [];
  return namesFrom(await res.json());
}

/**
 * The resource names in a list response. Lists come back as a bare array, as
 * `{ data: [...] }`, or — the brain search — as `{ notes: [...] }`.
 */
export function namesFrom(body: unknown): string[] {
  const wrapped = body as { data?: unknown; notes?: unknown } | null;
  const arr: unknown[] = Array.isArray(body)
    ? body
    : Array.isArray(wrapped?.data)
      ? wrapped.data
      : Array.isArray(wrapped?.notes)
        ? wrapped.notes
        : [];
  return arr
    .map((x) => {
      // Most resources have `name`; ops items (bugs/features) and brain notes
      // use title/summary.
      const o = x as { name?: unknown; title?: unknown; summary?: unknown };
      return String(o?.name ?? o?.title ?? o?.summary ?? "");
    })
    .filter(Boolean);
}

/** Retry a fetch a few times with short backoff on transient network errors. */
async function withRetry(fn: () => Promise<Response>, attempts = 3): Promise<Response> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 300 * (i + 1)));
    }
  }
  throw lastErr;
}

/** Names present before a case runs — lets the report flag new vs pre-existing. */
export async function snapshotState(cfg: EnvConfig, ...expects: ExpectState[]): Promise<StateSnapshot> {
  const types = new Set<StateType>();
  for (const e of expects) for (const t of Object.keys(e) as StateType[]) types.add(t);
  const out: StateSnapshot = {};
  for (const type of types) out[type] = await fetchNames(cfg, type).catch(() => []);
  return out;
}

/** Minimal create bodies for the resource types `setup` can directly pre-create. */
const SETUP_BODY: Partial<Record<StateType, (name: string) => unknown>> = {
  flags: (name) => ({ name, enabled: true }),
  events: (name) => ({ name }),
};

/** POST a JSON body to a resource's admin create endpoint. */
function postResource(cfg: EnvConfig, type: StateType, body: unknown): Promise<Response> {
  const url = `${cfg.baseUrl.replace(/\/$/, "")}/api/admin/${ENDPOINT[type]}`;
  return withRetry(() =>
    fetch(url, {
      method: "POST",
      headers: {
        "X-SDK-Key": cfg.token,
        "X-Project-Id": cfg.projectId,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }),
  );
}

// An alert rule needs a `metricId`, and a metric needs a backing event — so
// seeding an alert is really a 3-step create. All seeded alerts share ONE
// deliberately domain-word-free metric so its name can never satisfy another
// case's `expect_state` substring match (e.g. an alert-seed metric named
// "checkout…" would make the experiments case dedup instead of create).
const ALERT_SEED_EVENT = "alertseedevent";
const ALERT_SEED_METRIC = "alertseedmetric";

/** Fetch a metric's opaque id by exact name (the list read only exposes names). */
async function fetchMetricIdByName(cfg: EnvConfig, name: string): Promise<string | undefined> {
  const url = `${cfg.baseUrl.replace(/\/$/, "")}/api/admin/${ENDPOINT.metrics}`;
  const res = await withRetry(() =>
    fetch(url, { headers: { "X-SDK-Key": cfg.token, "X-Project-Id": cfg.projectId } }),
  ).catch(() => undefined);
  if (!res?.ok) return undefined;
  const body: unknown = await res.json().catch(() => null);
  const arr: unknown[] = Array.isArray(body) ? body : ((body as { data?: unknown[] })?.data ?? []);
  const hit = arr.find((x) => (x as { name?: string })?.name === name) as { id?: string } | undefined;
  return hit?.id;
}

/** Ensure the shared alert-seed event + metric exist; return the metric id. */
async function ensureAlertSeedMetricId(cfg: EnvConfig): Promise<string | undefined> {
  await postResource(cfg, "events", { name: ALERT_SEED_EVENT }).catch(() => undefined);
  const res = await postResource(cfg, "metrics", {
    name: ALERT_SEED_METRIC,
    event_name: ALERT_SEED_EVENT,
    query: `count(${ALERT_SEED_EVENT})`,
  }).catch(() => undefined);
  if (res?.ok) {
    const id = ((await res.json().catch(() => null)) as { id?: string } | null)?.id;
    if (id) return id;
  }
  // Already created by an earlier case this run — look the id up.
  return fetchMetricIdByName(cfg, ALERT_SEED_METRIC);
}

// An experiment needs a goal metric, which needs a backing event — so seeding
// one is a 2-step create (event, then experiment with an even control/treatment
// split). The seed event is deliberately domain-word-free so its name can never
// satisfy another case's `expect_state` substring match.
const EXP_SEED_EVENT = "expseedevent";

/** Pre-create the given experiments (draft, even split) if absent. */
async function seedExperiments(cfg: EnvConfig, names: string[]): Promise<void> {
  await postResource(cfg, "events", { name: EXP_SEED_EVENT }).catch(() => undefined);
  const existing = new Set(await fetchNames(cfg, "experiments").catch(() => []));
  for (const name of names) {
    if (existing.has(name)) continue;
    await postResource(cfg, "experiments", {
      name,
      universe: "default",
      allocation_percent: 100,
      groups: [
        { name: "control", weight: 5000 },
        { name: "treatment", weight: 5000 },
      ],
      goal_metric: { event: EXP_SEED_EVENT, aggregation: "count_users" },
    }).catch(() => undefined);
  }
}

/** Pre-create resources so a case has something existing to mutate or (not) duplicate. */
export async function setupState(cfg: EnvConfig, setup: ExpectState): Promise<void> {
  // Alerts are seeded specially — they need a backing metric (see above).
  if (setup.alerts?.length) {
    const metricId = await ensureAlertSeedMetricId(cfg);
    if (metricId) {
      const existing = new Set(await fetchNames(cfg, "alerts").catch(() => []));
      for (const name of setup.alerts) {
        if (existing.has(name)) continue;
        await postResource(cfg, "alerts", {
          name,
          metricId,
          comparator: "gt",
          threshold: 5,
        }).catch(() => undefined);
      }
    }
  }

  // Experiments are seeded specially — they need a backing goal metric/event.
  if (setup.experiments?.length) await seedExperiments(cfg, setup.experiments);

  for (const type of Object.keys(setup) as StateType[]) {
    const makeBody = SETUP_BODY[type];
    if (!makeBody) continue; // alerts/experiments handled above; other types not pre-creatable
    const existing = new Set(await fetchNames(cfg, type).catch(() => []));
    for (const name of setup[type] ?? []) {
      if (existing.has(name)) continue; // already there — leave it
      await postResource(cfg, type, makeBody(name)).catch(() => undefined);
    }
  }
}

const countMatches = (names: string[], needle: string): number =>
  names.filter((n) => n.toLowerCase().includes(needle.toLowerCase())).length;

/** Verify no duplicate was created: match-count after ≤ before, and it exists. */
export async function verifyNoDuplicate(
  cfg: EnvConfig,
  expect: ExpectState,
  before: StateSnapshot,
): Promise<StateResult> {
  const parts: string[] = [];
  let pass = true;
  for (const type of Object.keys(expect) as StateType[]) {
    const now = await fetchNames(cfg, type).catch(() => []);
    for (const needle of expect[type] ?? []) {
      const b = countMatches(before[type] ?? [], needle);
      const a = countMatches(now, needle);
      if (a === 0) {
        pass = false;
        parts.push(`${type}:"${needle}" GONE`);
      } else if (a > b) {
        pass = false;
        parts.push(`${type}:"${needle}" DUPLICATED (${b}→${a})`);
      } else {
        parts.push(`${type}:"${needle}" not duplicated (${a})`);
      }
    }
  }
  return { pass, detail: parts.join(", ") };
}

/** Check every expected resource exists now; annotate new vs pre-existing. */
export async function verifyState(
  cfg: EnvConfig,
  expect: ExpectState,
  before: StateSnapshot,
): Promise<StateResult> {
  const parts: string[] = [];
  let pass = true;
  for (const type of Object.keys(expect) as StateType[]) {
    const needles = expect[type] ?? [];
    // Poll the admin read: a just-created resource can lag the list endpoint
    // (D1 write → KV rebuild → CDN purge propagation), so a single read right
    // after the run yields a FALSE "MISSING". Re-read a few times until every
    // expected needle appears, or the budget runs out.
    let now: string[] = [];
    let fetchErr: unknown;
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        now = await fetchNames(cfg, type);
        fetchErr = undefined;
      } catch (err) {
        fetchErr = err;
      }
      const allFound =
        !fetchErr &&
        needles.every((nd) => now.some((n) => n.toLowerCase().includes(nd.toLowerCase())));
      if (allFound || attempt === 4) break;
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
    }
    if (fetchErr) {
      pass = false;
      parts.push(`${type}: fetch failed (${String(fetchErr).slice(0, 60)})`);
      continue;
    }
    for (const needle of needles) {
      const match = now.find((n) => n.toLowerCase().includes(needle.toLowerCase()));
      if (!match) {
        pass = false;
        parts.push(`${type}:"${needle}" MISSING`);
      } else {
        const isNew = !(before[type] ?? []).includes(match);
        parts.push(`${type}:${match}${isNew ? " (new)" : " (existing)"}`);
      }
    }
  }
  return { pass, detail: parts.join(", ") };
}
