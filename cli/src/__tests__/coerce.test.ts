import { describe, it, expect } from "vitest";
import { REPEATABLE, admitsString, makeCoercer, scalarType } from "../../scripts/coerce.mjs";
import { collect, items, list, scalar, strOrNull } from "../commands/_gen-runtime";

/** Stand-in for the generator's spec-aware $ref resolver. */
const SCHEMAS: Record<string, unknown> = {
  OpsItemStatus: { type: "string", enum: ["open", "fixed", "wont_fix"] },
};
const deref = (o: any) =>
  o && o.$ref ? SCHEMAS[String(o.$ref).split("/").pop()!] : o;
const coerce = makeCoercer(deref);

describe("scalarType", () => {
  it("reads the declared type, normalizing integer to number", () => {
    expect(scalarType({ type: "string" })).toBe("string");
    expect(scalarType({ type: "integer" })).toBe("number");
    expect(scalarType({ type: ["string", "null"] })).toBe("string");
  });

  it("infers from const/enum values when no type is declared", () => {
    expect(scalarType({ const: "all" })).toBe("string");
    expect(scalarType({ enum: ["a", "b"] })).toBe("string");
    expect(scalarType({ enum: [1, 2] })).toBe("number");
  });

  it("gives up on mixed or empty value sets", () => {
    expect(scalarType({ enum: ["a", 1] })).toBeNull();
    expect(scalarType({ enum: [] })).toBeNull();
    expect(scalarType({})).toBeNull();
  });
});

describe("coercer", () => {
  it("maps plain scalars to their helper", () => {
    expect(coerce({ type: "string" })).toBe("str");
    expect(coerce({ type: "integer" })).toBe("num");
    expect(coerce({ type: "number" })).toBe("num");
    expect(coerce({ type: "boolean" })).toBe("bool");
    expect(coerce({ type: "object" })).toBe("json");
    expect(coerce({ type: "array" })).toBe("json");
  });

  it("gives an array of short tokens the comma-list helper", () => {
    const tagName = { type: "string", minLength: 1, maxLength: 64 };
    expect(coerce({ type: "array", items: tagName })).toBe("list");
    expect(coerce({ type: "array", items: { type: "string", format: "email" } })).toBe("list");
    expect(coerce({ type: "array", items: { $ref: "#/OpsItemStatus" } })).toBe("list");
  });

  // Free text can hold commas, so it is never split — one item per occurrence.
  it("gives a free-text array one item per flag occurrence", () => {
    expect(coerce({ type: "array", items: { type: "string" } })).toBe("items");
    expect(coerce({ type: "array", items: { type: "string", maxLength: 120 } })).toBe("items");
    // `"Two" | { label, why }` — a bare word is a legal item.
    const labelOrObject = { anyOf: [{ type: "string", maxLength: 200 }, { type: "object" }] };
    expect(admitsString(labelOrObject)).toBe(true);
    expect(coerce({ type: "array", items: labelOrObject })).toBe("items");
    expect(REPEATABLE.has("items") && REPEATABLE.has("list")).toBe(true);
  });

  it("keeps arrays no bare word can be an item of JSON-only", () => {
    expect(coerce({ type: "array", items: { type: "object" } })).toBe("json");
    expect(coerce({ type: "array", items: { type: "integer" } })).toBe("json");
    expect(coerce({ type: "array", items: { anyOf: [{ type: "object" }, { type: "integer" }] } })).toBe("json");
    expect(REPEATABLE.has("json")).toBe(false);
  });

  it("unwraps a nullable union to its single real branch", () => {
    expect(coerce({ anyOf: [{ type: "string" }, { type: "null" }] })).toBe("strOrNull");
    expect(coerce({ anyOf: [{ type: "integer" }, { type: "null" }] })).toBe("num");
  });

  // The `ops list --type bug` regression: `enum | const "all"` is two real
  // branches, but both are strings, so the flag value must stay a string. It
  // used to fall through to json() and die with `expected JSON, got "bug"`.
  it("keeps a same-scalar union as that scalar", () => {
    expect(
      coerce({
        anyOf: [
          { type: "string", enum: ["bug", "feature_request", "error", "alert"] },
          { type: "string", const: "all" },
        ],
      }),
    ).toBe("str");
  });

  it("resolves $ref branches before judging the union", () => {
    expect(
      coerce({
        anyOf: [{ $ref: "#/components/schemas/OpsItemStatus" }, { type: "string", const: "all" }],
      }),
    ).toBe("str");
  });

  it("keeps a same-scalar numeric union numeric", () => {
    expect(coerce({ anyOf: [{ type: "integer" }, { type: "number" }] })).toBe("num");
  });

  // `--item T-12` on a `string | integer` field used to die in json() with
  // `expected JSON, got "T-12"` — a bare word is a legal value there.
  it("takes a bare word for a scalar union with a string in it", () => {
    expect(coerce({ anyOf: [{ type: "string" }, { type: "integer" }] })).toBe("scalar");
    expect(coerce({ anyOf: [{ type: "string" }, { type: "integer" }, { type: "null" }] })).toBe("scalar");
  });

  it("falls back to json for non-scalar unions and string-less mixed ones", () => {
    expect(coerce({ anyOf: [{ type: "boolean" }, { type: "integer" }] })).toBe("json");
    expect(coerce({ anyOf: [{ type: "string" }, { type: "object" }] })).toBe("json");
    expect(coerce({ anyOf: [{ type: "object" }, { type: "object" }] })).toBe("json");
    expect(coerce({ allOf: [{ type: "string" }] })).toBe("json");
  });
});

describe("list (runtime)", () => {
  it("splits a comma list, trimming and dropping blanks", () => {
    expect(list("ios, Checkout ,,")).toEqual(["ios", "Checkout"]);
    expect(list("ios")).toEqual(["ios"]);
  });

  it("still takes a JSON array and null", () => {
    expect(list('["a,b", "c"]')).toEqual(["a,b", "c"]);
    expect(list("null")).toBeNull();
    expect(list(undefined)).toBeUndefined();
  });
});

describe("repeatable flags (runtime)", () => {
  it("collect keeps every occurrence", () => {
    expect(collect("a", undefined)).toEqual(["a"]);
    expect(collect("b", ["a"])).toEqual(["a", "b"]);
  });

  it("list merges repeats, each still a comma list", () => {
    expect(list(["ios", "checkout, payments"])).toEqual(["ios", "checkout", "payments"]);
    expect(list(["ios,checkout"])).toEqual(["ios", "checkout"]);
    expect(list(['["a,b"]'])).toEqual(["a,b"]);
    expect(list(["null"])).toBeNull();
  });

  it("items takes each occurrence verbatim, commas and all", () => {
    expect(items(["Retry until success", "No retry, ever"])).toEqual(["Retry until success", "No retry, ever"]);
    expect(items("one")).toEqual(["one"]);
    expect(items(undefined)).toBeUndefined();
  });

  it("items still takes what json() took: an array, an object, null", () => {
    expect(items(['["a","b"]'])).toEqual(["a", "b"]);
    expect(items(['{"label":"Two","why":"too slow"}', "Five"])).toEqual([{ label: "Two", why: "too slow" }, "Five"]);
    expect(items(["null"])).toBeNull();
    // Text that merely starts with a bracket is text.
    expect(items(["[WIP] rename the flag"])).toEqual(["[WIP] rename the flag"]);
  });
});

describe("scalar (runtime)", () => {
  it("sends a JSON primitive when the value is one, the word otherwise", () => {
    expect(scalar("42")).toBe(42);
    expect(scalar("true")).toBe(true);
    expect(scalar("null")).toBeNull();
    expect(scalar("T-12")).toBe("T-12");
    expect(scalar("#42")).toBe("#42");
    expect(scalar('"42"')).toBe("42");
    expect(scalar('{"a":1}')).toBe('{"a":1}');
    expect(scalar(undefined)).toBeUndefined();
  });
});

describe("strOrNull", () => {
  it("sends JSON null for the literal null, the string otherwise", () => {
    expect(strOrNull("null")).toBeNull();
    expect(strOrNull("8")).toBe("8");
    expect(strOrNull(undefined)).toBeUndefined();
  });

  it("is picked for a clearable string, not a plain one", () => {
    expect(coerce({ type: ["string", "null"] })).toBe("strOrNull");
    expect(coerce({ type: "string" })).toBe("str");
  });
});
