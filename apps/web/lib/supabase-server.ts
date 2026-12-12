import { createServerClient } from "@supabase/ssr";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { User } from "@supabase/supabase-js";
import { getSupabaseAuthUrl } from "./supabase-auth-url";

export type RouteVerifyMode = "claims" | "server";

type ClaimsAuth = {
  getClaims: () => Promise<{
    data: { claims?: { sub?: string; email?: string } } | null;
    error: unknown;
  }>;
};

type ServerAuth = {
  getUser: () => Promise<{ data: { user: User | null } }>;
};

/**
 * "claims" verifies the access token locally (asymmetric key, cached public
 * keys). A banned or deleted user keeps read access until their access token
 * expires (the token lifetime set in Supabase Auth). "server" calls getUser(),
 * which checks the Auth server on every call.
 */
export async function resolveRouteUser(
  auth: ClaimsAuth & ServerAuth,
  verify: RouteVerifyMode = "server",
): Promise<User | null> {
  if (verify === "claims") {
    const { data, error } = await auth.getClaims();
    const sub = data?.claims?.sub;
    if (error || !sub) return null;
    return { id: sub, email: data?.claims?.email } as User;
  }
  const {
    data: { user },
  } = await auth.getUser();
  return user;
}

// Every call used to build a brand-new createServerClient() — a brand-new
// in-memory GoTrueClient with its own session state. When several routes hit
// the same expired session at once (a dashboard firing /api/signals,
// /api/prices, /api/cot, ... in parallel, or how-it-works's concurrent
// getStatsClient() calls), each instance independently called GoTrue's
// refresh-token endpoint with the SAME refresh token. GoTrue only allows one
// refresh per token in flight and answers every loser with 409 "Too many
// concurrent token refresh requests". @supabase/auth-js already de-dupes
// concurrent refreshes (GoTrueClient's refreshingDeferred), but only within
// one client instance, so callers presenting byte-identical Supabase auth
// cookies now share one client instance instead of each minting their own.
const AUTH_CLIENT_CACHE_TTL_MS = 10_000;
const SUPABASE_AUTH_COOKIE_PATTERN = /^sb-.+-auth-token(\.\d+)?$/;

type CachedAuthClient = { client: unknown; cachedAt: number };
const authClientCache = new Map<string, CachedAuthClient>();

export function authCookieCacheKey(allCookies: { name: string; value: string }[]): string | null {
  const authCookies = allCookies.filter(({ name }) => SUPABASE_AUTH_COOKIE_PATTERN.test(name));
  if (authCookies.length === 0) return null;
  return authCookies
    .map(({ name, value }) => `${name}=${value}`)
    .sort()
    .join("&");
}

export function getCachedAuthClient<T>(cacheKey: string | null, build: () => T): T {
  if (!cacheKey) return build();
  const now = Date.now();
  const cached = authClientCache.get(cacheKey);
  if (cached && now - cached.cachedAt < AUTH_CLIENT_CACHE_TTL_MS) {
    return cached.client as T;
  }
  const client = build();
  authClientCache.set(cacheKey, { client, cachedAt: now });
  for (const [key, entry] of authClientCache) {
    if (now - entry.cachedAt >= AUTH_CLIENT_CACHE_TTL_MS) authClientCache.delete(key);
  }
  return client;
}

/** Test-only: clears the auth-client cache between test cases. */
export function __resetAuthClientCacheForTests(): void {
  authClientCache.clear();
}

export type RouteSupabaseClients = {
  /** Cookie-scoped client bound to the request's own session — the only client that
   *  should ever be used to decide whether a request is authorized. */
  supabaseAuth: ReturnType<typeof createServerClient>;
  /** Prefers service-role (bypasses RLS) when SUPABASE_SERVICE_ROLE_KEY is set, else
   *  falls back to supabaseAuth. For data reads AFTER an auth decision has already
   *  been made from `user` below — never use this client's mere availability as the
   *  auth decision itself (that exact mistake once caused a real bug: an unauthenticated
   *  SSE request could read live data because service-role being configured, not an
   *  authenticated user, was gating the response — see events/stream/route.ts history). */
  supabase: ReturnType<typeof createServerClient> | ReturnType<typeof createServiceClient>;
  user: User | null;
};

/**
 * Builds the pair of Supabase clients most authenticated API routes need, plus the
 * resolved user. Extracted 2026-08-18 after this exact cookies()+createServerClient
 * boilerplate had been hand-copied into 4 separate routes (alerts/recent, signals,
 * signals/[id], events/stream) — the same divergence pattern that let the SSE 401 bug
 * happen in the first place. This function only builds clients and resolves `user`;
 * each caller keeps making its own auth-enforcement decision (401 vs dev-mode
 * fallback vs RLS-scoped-only reads) exactly as before — that policy differs
 * legitimately per route and is not something to collapse into one shared behavior.
 */
export async function getRouteSupabaseClients(options?: {
  verify?: RouteVerifyMode;
}): Promise<RouteSupabaseClients | null> {
  // REST/DB reads (the `supabase` client below) always use the raw project
  // URL — only the auth-decision client (`supabaseAuth`) can be routed
  // through the auth.bluebeaconresearch.com proxy. See lib/supabase-auth-url.ts.
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const authUrl = getSupabaseAuthUrl();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !authUrl || !supabaseAnonKey) return null;

  const cookieStore = await cookies();
  const allCookies = cookieStore.getAll();
  const supabaseAuth = getCachedAuthClient(authCookieCacheKey(allCookies), () =>
    createServerClient(authUrl, supabaseAnonKey, {
      cookies: {
        getAll: () => allCookies,
        setAll: () => {},
      },
    }),
  );

  const user = await resolveRouteUser(supabaseAuth.auth, options?.verify ?? "server");

  // SUPABASE_SECRET_KEY is Supabase's newer key-naming scheme; Vercel has
  // been migrated to it while Railway still uses the legacy name. Accept
  // either so a privileged client is available regardless of which platform
  // set which name (see SUPABASE_SERVICE_ROLE_KEY gap, 2026-09-26).
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  const supabase = serviceKey
    ? createServiceClient(supabaseUrl, serviceKey, { auth: { persistSession: false } })
    : supabaseAuth;

  return { supabaseAuth, supabase, user };
}

export async function createClient() {
  const cookieStore = await cookies();
  const allCookies = cookieStore.getAll();

  const supabaseUrl = getSupabaseAuthUrl();
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables.");
  }

  // Same concurrent-refresh fix as getRouteSupabaseClients above (HEALTH-3
  // Part 1, 2026-12-12): callers sharing byte-identical auth cookies share one
  // GoTrueClient instance instead of each minting their own, so one in-flight
  // token refresh is reused instead of each caller racing GoTrue and getting
  // back a 409 "Too many concurrent token refresh requests" for the losers.
  return getCachedAuthClient(authCookieCacheKey(allCookies), () =>
    createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll: () => allCookies,
        setAll: () => {},
      },
    }),
  );
}

