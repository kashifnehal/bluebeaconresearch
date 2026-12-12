import type { FastifyInstance } from "fastify";
import { z } from "zod";

const schema = z.object({
  eventType: z.string().min(1),
  region: z.string().min(1),
  commodity: z.string().min(1),
  horizon: z.enum(["4hr", "24hr", "48hr", "7d"]),
  from: z.string().optional(),
  to: z.string().optional(),
});

export async function backtestingRoutes(app: FastifyInstance) {
  app.post("/", async (req, reply) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Invalid body", issues: parsed.error.issues });
    }

    // No real backtest engine exists (#171) — never return invented numbers.
    return reply.send({ results: [], available: false });
  });
}
