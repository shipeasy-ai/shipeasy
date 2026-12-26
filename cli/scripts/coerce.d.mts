// Types for the plain-JS generator helper. Kept beside coerce.mjs so tsc
// resolves the declaration instead of pulling the .mjs into the src rootDir.

/** Schema fragments here are raw OpenAPI JSON — deliberately untyped. */
type Schema = Record<string, any>;

/** The CLI coercion helpers emitted into commands.gen.ts. */
export type Coercion = "str" | "strOrNull" | "num" | "bool" | "scalar" | "list" | "items" | "json";

export declare const scalarType: (b: Schema) => string | null;

export declare const isTokenList: (item: Schema) => boolean;

export declare const admitsString: (item: Schema, deref?: (o: Schema) => Schema) => boolean;

/** Coercers whose flag may be repeated (commander collects the occurrences). */
export declare const REPEATABLE: Set<string>;

export declare const makeCoercer: (
  deref: (o: Schema) => Schema,
) => (schema: Schema) => Coercion;
