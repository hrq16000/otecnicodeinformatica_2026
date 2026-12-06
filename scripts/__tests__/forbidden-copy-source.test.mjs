import { describe, expect, it } from "vitest";
import { maskRegexPredicates } from "../lib/forbidden-copy-source.mjs";

describe("forbidden contact copy in source", () => {
  const email = /mailto:|contato@[a-z0-9.-]+/i;
  it("does not mistake an executable rejection predicate for published copy", () => {
    expect(
      email.test(
        maskRegexPredicates("return /mailto:/.test(value);", "sanitizer.ts"),
      ),
    ).toBe(false);
  });
  it("still rejects a literal link on the same line as a predicate", () => {
    const src =
      'const ok = /mailto:/.test(value); const link = <a href="mailto:contact@example.invalid">Contato</a>';
    expect(email.test(maskRegexPredicates(src, "page.tsx"))).toBe(true);
  });
  it("retains strings and regexes not immediately used as test predicates", () => {
    expect(
      email.test(maskRegexPredicates('const text = "mailto:";', "page.ts")),
    ).toBe(true);
    expect(
      email.test(maskRegexPredicates("const pattern = /mailto:/;", "page.ts")),
    ).toBe(true);
  });
});
