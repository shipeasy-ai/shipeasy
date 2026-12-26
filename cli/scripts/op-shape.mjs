// Pure decisions the CLI generator makes about one operation, extracted from
// gen-commands.mjs so they can be unit tested (see src/__tests__/gen-commands.test.ts).
// A wrong answer here doesn't break the build — it breaks the command at runtime.

/**
 * Where an `x-cli.positional` name is sent: a path param, a request-body
 * property, or a query param — in that order. A positional that names a QUERY
 * param used to resolve to "body" and was then never sent at all
 * (`ops brain search <q>` dropped `<q>`), so every source is named explicitly and
 * an unresolvable name fails generation instead of shipping a dead argument.
 *
 * `required` drives the usage string: `<name>` when the call cannot be made
 * without it, `[name]` when the spec makes it optional.
 */
export function resolvePositional(name, { pathParams = [], bodyProps = null, queryParams = [] }, where = "operation") {
  const pp = pathParams.find((p) => p.name === name);
  if (pp) return { name, src: "path", required: true, schema: pp.schema, description: pp.description };
  const bp = bodyProps?.find((p) => p.name === name);
  if (bp) return { name, src: "body", required: true, schema: bp.schema, description: undefined };
  const qp = queryParams.find((p) => p.name === name);
  if (qp) return { name, src: "query", required: qp.required === true, schema: qp.schema, description: qp.description };
  throw new Error(
    `${where}: x-cli.positional "${name}" names no path param, body property or query param — it would be accepted and never sent`,
  );
}

/**
 * Read or write? A read needs no project binding and is advertised read-only.
 * The HTTP method decides — GET reads — with `x-cli.readOnly: true` for the rare
 * POST that only reads because its arguments ride the body (a series window).
 * The operationId is NOT consulted: `searchBrainNotes` and
 * `previewTrailMarketingAsset` are GETs that the old `list*`/`get*` prefix rule
 * called writes. Kept in step with mcp/scripts/gen-tools.mjs (same rule, same
 * extension) — both are pinned by a test.
 */
export const isReadOperation = (method, xcli) => String(method).toLowerCase() === "get" || xcli?.readOnly === true;
