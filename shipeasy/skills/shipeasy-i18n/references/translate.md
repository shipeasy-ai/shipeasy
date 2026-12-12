# Machine-translating into a new locale

Stand up a new locale end-to-end: create the target profile, pull the source
profile's keys **with their context**, load the project glossary and house
style, translate in context-rich batches (in this agent), check the result for
consistency and fit, push it, have a human review it, then publish to the CDN.

There is **no single MCP tool or CLI verb** for the machine-translation step —
this workflow orchestrates it over the i18n MCP tools (`i18n_profiles_create`,
`i18n_keys_list`, `i18n_keys_push`, `i18n_profiles_publish`).

The target profile comes from the user (e.g. `fr:prod`); `--from` sets the
source profile (default `en:prod`).

## Why context matters

Translating each value on its own produces literal, inconsistent copy that
doesn't fit the UI: "Today at a glance" → "Сегодня в двух словах", "Provider
hours" → "Часы поставщика" when *provider* meant *clinician*, and one concept
rendered three different ways across hundreds of keys. A short UI string is
ambiguous without knowing **where it sits** (the key path, its description, its
neighbours) and **what the product calls things** (the glossary). Every step
below exists to give the model that information and then check it used it.

## Steps

1. **Create the target profile** for the new locale:

   ```
   mcp tool: i18n_profiles_create { "name": "<target>" }
   ```

   The locale is encoded in the profile handle (e.g. `fr:prod`) — there are no
   separate locale fields. (CLI equivalent: `shipeasy i18n profiles create <target>`.)

2. **Pull the source keys with their context.** List the source profile and
   capture each key's `key`, `value` **and `description`**:

   ```
   mcp tool: i18n_profiles_list                                   # find the source profile id
   mcp tool: i18n_keys_list { "profile_id": "<source profile id>", "limit": 500 }
   ```

   Page with `offset` (or `prefix`) until a page comes back shorter than
   `limit`. Also list the **target** profile: keys that already have a value
   there (human edits) are skipped — the push is insert-only anyway, and they
   are the best evidence of the terms the team already chose.

3. **Load the glossary and house style.** The project glossary lives in the
   repo at `shipeasy-glossary.json` (project root, committed, reviewed like
   code) so every translate run applies the same terms:

   ```json
   {
     "doNotTranslate": ["Shipeasy", "SKU"],
     "terms": {
       "provider": { "description": "a clinician, never a supplier", "ru": "врач" },
       "appointment desk": { "ru": "регистратура" }
     },
     "style": {
       "*":  ["no trailing period on labels or one-sentence copy", "no em dash"],
       "ru": ["use the formal «вы»"]
     }
   }
   ```

   - `terms` keys are source-language terms (case-insensitive); each maps
     locale codes (the part of the profile handle before `:`) to the one
     translation to use. `description` disambiguates the meaning.
   - `doNotTranslate` entries stay verbatim in every locale.
   - `style` holds house rules: `*` applies to every locale, a locale code to
     that locale only.
   - `--glossary term=translation,…` pairs from the invocation are merged on
     top for this run.

   **No glossary yet, or no entries for this locale?** Build one before
   translating anything: scan the source values for recurring domain nouns,
   product names and ambiguous terms (a word used in 3+ keys, or one whose
   meaning depends on the domain — *provider*, *desk*, *account*, *plan*),
   propose a translation for each, and **show the list to the user to confirm**
   (in an unattended run, write it and list it in the report as unconfirmed).
   Save the confirmed entries to `shipeasy-glossary.json`. A consistent term
   list is what stops the same concept being translated three ways.

4. **Translate in context-rich batches.** Group keys by namespace (the key
   path up to its last `.`) so each batch is one screen or feature. For every
   batch, give the model:

   - the product's domain in one line (what the app does, who uses it);
   - every key in the batch as `key`, source `value`, `description`;
   - the batch's **neighbouring keys** — the other values under the same
     namespace, so a heading is translated knowing the labels and buttons
     around it;
   - the glossary entries whose source term occurs in the batch, plus
     `doNotTranslate`, and the house-style rules for this locale.

   Instruct it to: translate the meaning for that UI position, not word by
   word; use the glossary translation for every glossary term; preserve every
   placeholder verbatim (`{{count}}`, `{name}`, `%s`, ICU plural/select
   syntax) and any markup; keep the register of the source (a terse label
   stays a terse label); and keep the length close to the source so the
   string fits the same space. This is your own model call, run in this
   agent — the source strings never leave the local environment.

5. **Check before you push.** Run these over the full translated set and fix
   every hit (re-translate the key with the reason in the prompt):

   - **Glossary consistency** — a source value containing a glossary term
     whose translation does not contain that term's glossary translation (or
     a `doNotTranslate` entry that was translated). Also flag a recurring
     non-glossary term translated two different ways across keys — pick one
     and add it to the glossary.
   - **Placeholders** — the set of placeholders differs from the source's.
   - **House style** — every `style` rule (e.g. a trailing `.` on a label or
     one-sentence string, an em dash `—`).
   - **Fit** — a translation of a short string (≤ 30 characters: labels,
     buttons, headings, tabs) more than 1.5× the source length. Shorten it,
     or list it for review if it can't be shortened without losing meaning.
   - **Leftovers** — source-language text left untranslated.

6. **Push the translated values** into the target profile (insert-only — this
   never clobbers human edits already made there; only add `"force": true` if
   the user explicitly asked to re-translate over the existing values):

   ```
   mcp tool: i18n_keys_push {
     "profile_id": "<target profile id>",
     "keys": [ { "key": "home.cta", "value": "Commencer" }, … ]
   }
   ```

7. **Hand off for review, then publish.** Machine-translated values need a
   human pass before users see them. Write a review list to the user (and, for
   a large run, to `shipeasy-translation-review-<locale>.md` in the repo): the
   glossary terms you added or that are unconfirmed, every key the checks in
   step 5 could not fully fix, and the keys whose source was most ambiguous.
   **Don't publish until the user has reviewed it** — in an unattended run,
   stop after the push and report the list. Once reviewed, publish
   profile-wide:

   ```
   mcp tool: i18n_profiles_publish { "profileId": "<target profile id>" }
   ```

   CLI fallback: `shipeasy i18n publish --profile <target>`.

8. **Wire the locale up** so the app can request it — the loader picks the
   profile via `data-profile` (or the SSR fetch). Point the user at where the
   active profile is selected for their framework; this workflow does not
   change runtime locale selection.

## Notes

- Cost + latency scale with key count × locales; translate per namespace
  batch rather than key-by-key. Very large namespaces: split them, but always
  send the whole namespace's source values as the neighbouring context.
- Keys with no `description` are the ambiguous ones — when the batch context
  still doesn't settle a meaning, suggest the user add a description to the
  source key (`i18n_keys_update`) rather than guessing.
- Commit `shipeasy-glossary.json` changes with the run so the next run (and
  the next locale) reuses the same terms.
- No deletion here — removing a locale/profile is a dashboard action.
