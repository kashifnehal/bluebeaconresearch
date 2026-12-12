import { NextResponse } from "next/server";
import { z } from "zod";
import { rateLimitOrPass } from "@/lib/ratelimit";
import { apiError } from "@/lib/api-response";

const schema = z.object({
  eventType: z.string().min(1),
  region: z.string().min(1),
  commodity: z.string().min(1),
  horizon: z.enum(["4hr", "24hr", "48hr", "7d"]),
  from: z.string().optional(),
  to: z.string().optional(),
});

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown";
  try {
    const rl = await rateLimitOrPass(`backtesting:${ip}`);
    if (!rl.success) {
      return apiError(429, "rate_limited");
    }
  } catch (err) {
    console.warn("⚠️ [API Backtesting] Rate limit check failed, continuing:", err);
  }

  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return apiError(400, "invalid_body", parsed.error.issues.map((i) => i.message).join("; "));
  }

  // No real backtest engine exists (#171) — never return invented numbers.
  return NextResponse.json({ results: [], available: false });
}
