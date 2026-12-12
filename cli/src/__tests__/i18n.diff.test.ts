import { describe, it, expect } from "vitest";
import {
  diffKindsFromFlags,
  fetchI18nDiff,
  type I18nDiffItem,
  type I18nDiffPage,
} from "../commands/i18n";

const item = (key: string, kind: I18nDiffItem["kind"]): I18nDiffItem => ({
  key,
  kind,
  sourceValue: `src ${key}`,
  targetValue: kind === "missing" ? null : `tgt ${key}`,
  sourceUpdatedAt: "2026-01-01T00:00:00.000Z",
  targetUpdatedAt: kind === "missing" ? null : "2026-01-01T00:00:00.000Z",
});

const page = (items: I18nDiffItem[], total: number): I18nDiffPage => ({
  from: { id: "p1", name: "en:prod" },
  to: { id: "p2", name: "ru:prod" },
  counts: { source: 5000, missing: 1, sameAsSource: 1, stale: 1 },
  total,
  items,
});

describe("diffKindsFromFlags", () => {
  it("selects every kind when no flag is set", () => {
    expect(diffKindsFromFlags({})).toEqual(["missing", "same_as_source", "stale"]);
  });
  it("maps each flag to its kind", () => {
    expect(diffKindsFromFlags({ missing: true, stale: true })).toEqual(["missing", "stale"]);
    expect(diffKindsFromFlags({ sameAsSource: true })).toEqual(["same_as_source"]);
  });
});

describe("fetchI18nDiff", () => {
  it("filters one kind server-side", async () => {
    const paths: string[] = [];
    const res = await fetchI18nDiff(
      async (p) => {
        paths.push(p);
        return page([item("a", "missing")], 1);
      },
      "en:prod",
      "ru:prod",
      ["missing"],
    );
    expect(paths).toHaveLength(1);
    const qs = new URL(paths[0]!, "http://x").searchParams;
    expect(qs.get("from")).toBe("en:prod");
    expect(qs.get("to")).toBe("ru:prod");
    expect(qs.get("kind")).toBe("missing");
    expect(res.items.map((i) => i.key)).toEqual(["a"]);
  });

  it("fetches unfiltered and narrows locally for two kinds", async () => {
    const paths: string[] = [];
    const res = await fetchI18nDiff(
      async (p) => {
        paths.push(p);
        return page([item("a", "missing"), item("b", "same_as_source"), item("c", "stale")], 3);
      },
      "en:prod",
      "ru:prod",
      ["missing", "same_as_source"],
    );
    expect(new URL(paths[0]!, "http://x").searchParams.has("kind")).toBe(false);
    expect(res.items.map((i) => i.key)).toEqual(["a", "b"]);
    expect(res.total).toBe(2);
  });

  it("walks every page", async () => {
    const full = Array.from({ length: 1000 }, (_, n) => item(`k${n}`, "missing"));
    const offsets: string[] = [];
    const res = await fetchI18nDiff(
      async (p) => {
        const off = new URL(p, "http://x").searchParams.get("offset")!;
        offsets.push(off);
        return off === "0" ? page(full, 1001) : page([item("last", "missing")], 1001);
      },
      "en:prod",
      "ru:prod",
      ["missing"],
    );
    expect(offsets).toEqual(["0", "1000"]);
    expect(res.items).toHaveLength(1001);
  });
});
