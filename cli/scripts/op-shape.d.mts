// Types for scripts/op-shape.mjs (the generator itself is plain JS; this file
// exists so the unit test type-checks without pulling the .mjs into the program).

/** A path or query parameter, as the bundled spec carries it. */
export interface SpecParam {
  name: string;
  required?: boolean;
  description?: string;
  schema?: unknown;
}

/** A request-body property the generator turned into a flag or an argument. */
export interface BodyProp {
  name: string;
  schema: unknown;
  required: boolean;
}

export interface PositionalSource {
  name: string;
  src: "path" | "body" | "query";
  required: boolean;
  schema: unknown;
  description: string | undefined;
}

export function resolvePositional(
  name: string,
  op: { pathParams?: SpecParam[]; bodyProps?: BodyProp[] | null; queryParams?: SpecParam[] },
  where?: string,
): PositionalSource;

/** `xcli` is the operation's whole `x-cli` block; only `readOnly` is read. */
export function isReadOperation(
  method: string,
  xcli?: { readOnly?: boolean; [key: string]: unknown } | null,
): boolean;
