import { test } from "node:test";
import assert from "node:assert/strict";
import {
  publicCredentials,
  publicConfigurationReason,
  runPublicDataGate,
} from "./security-public-data.mjs";

const project = "abcdefghijklmnopqrst";
const config = `project_id = "${project}"`;
const key = "sb_publishable_fixture";
const credentials = { origin: `https://${project}.supabase.co`, key };
const env = {
  VITE_SUPABASE_URL: credentials.origin,
  VITE_SUPABASE_PUBLISHABLE_KEY: key,
};
const jwt = (role, ref = project) =>
  [
    "e30",
    Buffer.from(JSON.stringify({ role, ref })).toString("base64url"),
    "sig",
  ].join(".");
test("accepts only project-bound and public credentials", () => {
  assert.deepEqual(
    publicCredentials({ env, envFile: "", config }),
    credentials,
  );
  for (const value of [
    "sb_secret_fixture",
    jwt("service_role"),
    jwt("anon", "other"),
    "invalid",
  ]) {
    assert.throws(() =>
      publicCredentials({
        env: { ...env, VITE_SUPABASE_PUBLISHABLE_KEY: value },
        envFile: "",
        config,
      }),
    );
  }
  assert.equal(
    publicCredentials({
      env: { ...env, VITE_SUPABASE_PUBLISHABLE_KEY: jwt("anon") },
      envFile: "",
      config,
    }).key,
    jwt("anon"),
  );
  for (const url of [
    "https://other.supabase.co",
    credentials.origin + "/rest/v1",
    credentials.origin + "?secret=test",
    "http://" + project + ".supabase.co",
  ]) {
    assert.throws(() =>
      publicCredentials({
        env: { ...env, VITE_SUPABASE_URL: url },
        envFile: "",
        config,
      }),
    );
  }
  assert.throws(() => publicCredentials({ env: {}, envFile: "", config }));
});
const logs = [];
const log = { log: (s) => logs.push(s), error: (s) => logs.push(s) };
test("checks allowed access and denial, without consuming any response body", async () => {
  const calls = [];
  const statuses = [200, 403, 401, 403, 403];
  const fetcher = async (url, init) => {
    calls.push([url, init]);
    return {
      status: statuses.shift(),
      json() {
        throw new Error("body was read");
      },
    };
  };
  assert.equal(await runPublicDataGate({ credentials, fetcher, log }), true);
  assert.equal(calls.length, 5);
  assert.ok(
    calls
      .slice(0, 4)
      .every(([, init]) => init.method === "HEAD" && init.redirect === "error"),
  );
  assert.deepEqual(JSON.parse(calls[4][1].body), {
    city_slug: null,
    url: null,
  });
  assert.match(calls[4][1].headers.Prefer, /tx=rollback/);
  assert.ok(!logs.join("\n").includes(key));
});
test("fails on a false denial, unexpected status, or network exception; logs never include raw error", async () => {
  let n = 0;
  assert.equal(
    await runPublicDataGate({
      credentials,
      log,
      fetcher: async () => {
        n++;
        return { status: 401 };
      },
    }),
    false,
  );
  assert.equal(n, 1);
  for (const status of [200, 400, 404, 500]) {
    n = 0;
    assert.equal(
      await runPublicDataGate({
        credentials,
        log,
        fetcher: async () => ({ status: ++n === 1 ? 200 : status }),
      }),
      false,
    );
  }
  assert.equal(
    await runPublicDataGate({
      credentials,
      log,
      fetcher: async () => {
        throw new Error("fixture-sensitive-secret");
      },
    }),
    false,
  );
  assert.ok(!logs.join("\n").includes("fixture-sensitive-secret"));
});

test("reports fixed configuration codes without exposing supplied values", () => {
  const cases = [
    [{}, "VITE_SUPABASE_URL_MISSING"],
    [
      { VITE_SUPABASE_URL: credentials.origin },
      "VITE_SUPABASE_PUBLISHABLE_KEY_MISSING",
    ],
    [{ ...env, VITE_SUPABASE_URL: "not-a-url" }, "SUPABASE_URL_INVALID"],
    [
      { ...env, VITE_SUPABASE_URL: "https://other.supabase.co" },
      "SUPABASE_PROJECT_MISMATCH",
    ],
    [
      { ...env, VITE_SUPABASE_PUBLISHABLE_KEY: "sb_secret_fixture" },
      "SUPABASE_PUBLIC_KEY_INVALID",
    ],
  ];
  for (const [variables, reason] of cases) {
    assert.throws(
      () =>
        publicCredentials({
          env: variables,
          envFile: "",
          config,
          viteOnly: true,
        }),
      (error) =>
        publicConfigurationReason(error) === reason &&
        !error.message.includes(key),
    );
  }
  assert.equal(
    publicConfigurationReason(new Error("private fixture")),
    "PUBLIC_CONFIGURATION_INVALID",
  );
});
