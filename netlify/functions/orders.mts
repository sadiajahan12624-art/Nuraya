import type { Config } from "@netlify/functions";
import { randomInt } from "node:crypto";
import { db } from "../../db/index.js";
import { orders } from "../../db/schema.js";
import { validateOrder } from "../../lib/order-rules.js";

// Easy-to-read characters only (no 0/O, 1/I)
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
function newOrderCode() {
  let s = "NUR";
  for (let i = 0; i < 7; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}

export default async (req: Request) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "POST" } });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot field: real customers never fill it in
  if (body && typeof body === "object" && (body as Record<string, unknown>).website) {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const result = validateOrder(body);
  if (!result.ok) {
    return Response.json({ error: result.errors[0], errors: result.errors }, { status: 422 });
  }

  const o = result.order;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const [row] = await db
        .insert(orders)
        .values({ orderCode: newOrderCode(), ...o })
        .returning({ orderCode: orders.orderCode, createdAt: orders.createdAt });
      return Response.json(
        {
          orderId: row.orderCode,
          createdAt: row.createdAt,
          items: o.items,
          subtotal: o.subtotal,
          deliveryCharge: o.deliveryCharge,
          total: o.total,
        },
        { status: 201 },
      );
    } catch (err) {
      const code = (err as { code?: string; cause?: { code?: string } }).code ?? (err as { cause?: { code?: string } }).cause?.code;
      if (code === "23505") continue; // order code collision, try another one
      console.error("Failed to save order", err);
      return Response.json({ error: "Sorry, we could not save your order. Please try again." }, { status: 500 });
    }
  }
  return Response.json({ error: "Sorry, we could not save your order. Please try again." }, { status: 500 });
};

export const config: Config = {
  path: "/api/orders",
  method: "POST",
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
