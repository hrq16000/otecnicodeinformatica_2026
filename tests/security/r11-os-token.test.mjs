import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";

// Only the edge module's environment adapter is synthetic; cryptography,
// normalization, expiry and token verification execute the production code.
const secret = randomBytes(32).toString("hex");
globalThis.Deno = { env: { get: () => secret } };
const { signOsToken, verifyOsToken, normalizePhone, sha256 } =
  await import("../../supabase/functions/_shared/osToken.ts");
const phone = "41999999999";
test("session: valid, wrong scope, expired, modified and malformed", async () => {
  const signed = await signOsToken(phone, "session", 60);
  assert.equal(await verifyOsToken(signed, "session"), phone);
  assert.equal(await verifyOsToken(signed, "stream"), null);
  assert.equal(
    await verifyOsToken(await signOsToken(phone, "session", -1), "session"),
    null,
  );
  assert.equal(
    await verifyOsToken(
      (signed[0] === "A" ? "B" : "A") + signed.slice(1),
      "session",
    ),
    null,
  );
  assert.equal(await verifyOsToken("invalid", "session"), null);
  assert.equal(
    await verifyOsToken(await signOsToken("123", "session", 60), "session"),
    null,
  );
});
test("stream: encryption, scope, alteration and expiry", async () => {
  const signed = await signOsToken(phone, "stream", 60);
  assert.match(signed, /^v2\./);
  assert.equal(await verifyOsToken(signed, "stream"), phone);
  assert.equal(await verifyOsToken(signed, "session"), null);
  const [, iv, ciphertext] = signed.split(".");
  const altered = (ciphertext[0] === "A" ? "B" : "A") + ciphertext.slice(1);
  assert.equal(
    await verifyOsToken(["v2", iv, altered].join("."), "stream"),
    null,
  );
  assert.equal(
    await verifyOsToken(await signOsToken(phone, "stream", -1), "stream"),
    null,
  );
  assert.equal(
    Buffer.from(ciphertext, "base64url").includes(Buffer.from(phone)),
    false,
  );
});
test("normalization and salted hash", async () => {
  assert.equal(normalizePhone("+55 (41) 99999-9999"), phone);
  assert.equal(normalizePhone("123"), null);
  assert.notEqual(
    await sha256("code:fixture-a:123456"),
    await sha256("code:fixture-b:123456"),
  );
});
