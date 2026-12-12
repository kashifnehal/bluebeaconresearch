import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { User } from "@supabase/supabase-js";

import {
  resolveRouteUser,
  authCookieCacheKey,
  getCachedAuthClient,
  __resetAuthClientCacheForTests,
} from "./supabase-server";

const here = dirname(fileURLToPath(import.meta.url));
const apiRoot = join(here, "../app/api");

function runTest(name: string, fn: () => Promise<void> | void) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      console.log(`✔ ${name}`);
    })
    .catch((err) => {
      console.error(`✖ ${name}`);
      console.error(err);
      process.exitCode = 1;
    });
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else if (name.endsWith(".ts") && !name.endsWith(".test.ts")) out.push(path);
  }
  return out;
}

async function main() {
  await runTest("claims mode does not call getUser", async () => {
    let getUserCalls = 0;
    const user = await resolveRouteUser(
      {
        getUser: async () => {
          getUserCalls += 1;
          return { data: { user: { id: "server" } as User } };
        },
        getClaims: async () => ({
          data: { claims: { sub: "local", email: "local@example.com" } },
          error: null,
        }),
      },
      "claims",
    );
    assert.equal(getUserCalls, 0);
    assert.equal(user?.id, "local");
    assert.equal(user?.email, "local@example.com");
  });

  await runTest("server mode still calls getUser", async () => {
    let getUserCalls = 0;
    let claimsCalls = 0;
    const user = await resolveRouteUser(
      {
        getUser: async () => {
          getUserCalls += 1;
          return { data: { user: { id: "server", email: "server@example.com" } as User } };
        },
        getClaims: async () => {
          claimsCalls += 1;
          return { data: null, error: null };
        },
      },
      "server",
    );
    assert.equal(getUserCalls, 1);
    assert.equal(claimsCalls, 0);
    assert.equal(user?.id, "server");
  });

  await runTest("an error or missing claims means signed out", async () => {
    const errored = await resolveRouteUser(
      {
        getUser: async () => {
          throw new Error("server mode must not run");
        },
        getClaims: async () => ({ data: null, error: { message: "bad token" } }),
      },
      "claims",
    );
    assert.equal(errored, null);

    const missing = await resolveRouteUser(
      {
        getUser: async () => {
          throw new Error("server mode must not run");
        },
        getClaims: async () => ({ data: { claims: {} }, error: null }),
      },
      "claims",
    );
    assert.equal(missing, null);
  });

  // HEALTH-3: regression coverage for the 409 "Too many concurrent token
  // refresh requests" error. getRouteSupabaseClients() used to build a brand
  // new auth client per call, so six route handlers reading the same expired
  // session in parallel each triggered their own refresh against GoTrue,
  // which allows only one refresh per refresh token in flight. These tests
  // exercise the caching layer that now lets concurrent callers presenting
  // the same auth cookies share one client (and therefore one refresh).
  await runTest("six concurrent callers with the same session share one client and refresh once", async () => {
    __resetAuthClientCacheForTests();
    let buildCalls = 0;
    let refreshCalls = 0;

    // Stands in for a GoTrueClient instance: the first getClaims() call on
    // a given instance starts (and single-flights) a refresh; later calls
    // on the SAME instance reuse the already-refreshed result, same as the
    // real refreshingDeferred mechanism in @supabase/auth-js.
    function buildFakeAuthClient() {
      buildCalls += 1;
      let refreshed = false;
      let inFlight: Promise<void> | null = null;
      return {
        auth: {
          getClaims: async () => {
            if (!refreshed) {
              inFlight ??= (async () => {
                refreshCalls += 1;
                await Promise.resolve();
                refreshed = true;
              })();
              await inFlight;
            }
            return { data: { claims: { sub: "user-1", email: "user-1@example.com" } }, error: null };
          },
          getUser: async () => {
            throw new Error("claims mode must not call getUser");
          },
        },
      };
    }

    const expiredSessionCookies = [{ name: "sb-proj-auth-token", value: "expired-session-v1" }];
    const key = authCookieCacheKey(expiredSessionCookies);
    const clients = Array.from({ length: 6 }, () => getCachedAuthClient(key, buildFakeAuthClient));

    assert.equal(buildCalls, 1, "all six calls should reuse one cached client");
    for (const client of clients) assert.equal(client, clients[0]);

    const users = await Promise.all(clients.map((c) => resolveRouteUser(c.auth, "claims")));
    assert.equal(refreshCalls, 1, "six parallel route handlers should cause at most one refresh");
    for (const user of users) assert.equal(user?.id, "user-1");
  });

  await runTest("a session that is not expired never refreshes", async () => {
    __resetAuthClientCacheForTests();
    let refreshCalls = 0;
    const buildFreshAuthClient = () => ({
      auth: {
        getClaims: async () => ({ data: { claims: { sub: "user-2" } }, error: null }),
        getUser: async () => {
          throw new Error("claims mode must not call getUser");
        },
      },
    });

    const validSessionCookies = [{ name: "sb-proj-auth-token", value: "valid-session-v1" }];
    const key = authCookieCacheKey(validSessionCookies);
    const client = getCachedAuthClient(key, buildFreshAuthClient);
    await Promise.all(Array.from({ length: 6 }, () => resolveRouteUser(client.auth, "claims")));
    assert.equal(refreshCalls, 0);
  });

  await runTest("requests with no Supabase auth cookie are never cached", () => {
    assert.equal(authCookieCacheKey([]), null);
    assert.equal(authCookieCacheKey([{ name: "other-cookie", value: "x" }]), null);

    let builds = 0;
    const build = () => ({ id: ++builds });
    const a = getCachedAuthClient(null, build);
    const b = getCachedAuthClient(null, build);
    assert.equal(builds, 2);
    assert.notEqual(a, b);
  });

  await runTest("different sessions never share a cached client", () => {
    __resetAuthClientCacheForTests();
    let builds = 0;
    const build = () => ({ id: ++builds });
    const keyA = authCookieCacheKey([{ name: "sb-proj-auth-token", value: "user-a-session" }]);
    const keyB = authCookieCacheKey([{ name: "sb-proj-auth-token", value: "user-b-session" }]);
    const clientA = getCachedAuthClient(keyA, build);
    const clientB = getCachedAuthClient(keyB, build);
    assert.equal(builds, 2);
    assert.notEqual(clientA, clientB);
  });

  await runTest("an invalid/empty session still resolves to signed-out, cache or not", async () => {
    __resetAuthClientCacheForTests();
    const buildInvalidAuthClient = () => ({
      auth: {
        getClaims: async () => ({ data: null, error: { message: "bad_jwt" } }),
        getUser: async () => {
          throw new Error("claims mode must not call getUser");
        },
      },
    });
    const invalidSessionCookies = [{ name: "sb-proj-auth-token", value: "garbage" }];
    const key = authCookieCacheKey(invalidSessionCookies);
    const client = getCachedAuthClient(key, buildInvalidAuthClient);
    const users = await Promise.all(Array.from({ length: 6 }, () => resolveRouteUser(client.auth, "claims")));
    for (const user of users) assert.equal(user, null);
  });

  await runTest("verify claims is only in read-only GET route files", () => {
    const mutating = /export async function (POST|PUT|PATCH|DELETE)\b/;
    const offenders: string[] = [];
    for (const file of walk(apiRoot)) {
      const src = readFileSync(file, "utf8");
      if (src.includes('verify: "claims"') && mutating.test(src)) {
        offenders.push(file.slice(apiRoot.length + 1));
      }
    }
    assert.deepEqual(offenders, []);
  });
}

void main();
