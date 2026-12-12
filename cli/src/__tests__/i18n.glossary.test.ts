import { describe, it, expect } from "vitest";
import { buildGlossaryBody } from "../commands/i18n";

describe("buildGlossaryBody", () => {
  it("builds one term from the flags", () => {
    expect(
      buildGlossaryBody({ profile: "ru:prod", term: "provider", translation: "врач", note: "a clinician" }),
    ).toEqual({
      profile: "ru:prod",
      terms: [{ term: "provider", translation: "врач", note: "a clinician" }],
    });
  });

  it("sends a do-not-translate term without a translation", () => {
    expect(buildGlossaryBody({ term: "Shipeasy", doNotTranslate: true })).toEqual({
      terms: [{ term: "Shipeasy", doNotTranslate: true }],
    });
  });

  it("appends the flag term to a file's terms and lets flags override style and profile", () => {
    const body = buildGlossaryBody(
      { term: "desk", translation: "регистратура", style: ["No em dash"], profile: "ru:prod" },
      { profile: "fr:prod", terms: [{ term: "provider", translation: "врач" }], style: ["x"] },
    );
    expect(body).toEqual({
      profile: "ru:prod",
      terms: [
        { term: "provider", translation: "врач" },
        { term: "desk", translation: "регистратура" },
      ],
      style: ["No em dash"],
    });
  });

  it("sends only style when no term is given", () => {
    expect(buildGlossaryBody({ style: ["No trailing period"] })).toEqual({
      style: ["No trailing period"],
    });
  });
});
