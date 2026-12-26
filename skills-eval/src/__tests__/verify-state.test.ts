import { describe, expect, it } from "vitest";
import { namesFrom } from "../verify-state.js";

// The outcome check reads resource names out of three list envelopes. A shape
// it does not recognise reads as "nothing there", which fails a case that
// actually worked — so each envelope is pinned.
describe("namesFrom", () => {
  it("reads a bare array and a { data } list by name", () => {
    expect(namesFrom([{ name: "checkout" }, { name: "billing" }])).toEqual(["checkout", "billing"]);
    expect(namesFrom({ data: [{ name: "checkout" }] })).toEqual(["checkout"]);
  });

  it("reads ops items by title", () => {
    expect(namesFrom({ data: [{ title: "CSV export 500s" }] })).toEqual(["CSV export 500s"]);
  });

  it("reads the brain search's { notes } by title", () => {
    const body = {
      notes: [
        { slug: "ledger-runs-on-postgres", type: "decision", title: "Ledger runs on Postgres" },
        { slug: "item/42", type: "item", title: "Checkout button misaligned" },
      ],
      terms: [],
    };
    expect(namesFrom(body)).toEqual(["Ledger runs on Postgres", "Checkout button misaligned"]);
  });

  it("reads nothing out of an error body or an unknown shape", () => {
    expect(namesFrom({ error: "Forbidden", code: "FORBIDDEN" })).toEqual([]);
    expect(namesFrom(null)).toEqual([]);
    expect(namesFrom({ notes: "nope" })).toEqual([]);
  });
});
