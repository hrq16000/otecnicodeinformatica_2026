import assert from "node:assert/strict";
import { test } from "node:test";
globalThis.Deno = { env: { get: () => "synthetic-test-secret-not-for-deployment" } };
const { signOsToken, verifyOsTokenClaims } = await import("../functions/_shared/osToken.ts");
test("session and stream bind to one revocable identifier; independent tokens do not", async () => {
  const phone = "41990000000";
  const session = await signOsToken(phone, "session", 60);
  const claims = await verifyOsTokenClaims(session, "session");
  assert.ok(claims?.sid);
  const stream = await signOsToken(phone, "stream", 30, claims.sid);
  assert.equal((await verifyOsTokenClaims(stream, "stream"))?.sid, claims.sid);
  assert.notEqual((await verifyOsTokenClaims(await signOsToken(phone, "session", 60), "session"))?.sid, claims.sid);
  assert.equal(await verifyOsTokenClaims(stream, "session"), null);
  assert.equal(await verifyOsTokenClaims(await signOsToken(phone, "session", -1), "session"), null);
  assert.equal(await verifyOsTokenClaims(await signOsToken(phone, "session", 60, "invalid"), "session"), null);
});
