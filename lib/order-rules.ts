// Server-side order rules. Prices and delivery charges always come from catalog.js,
// never from the browser, so a customer cannot change what they pay.
import catalog from "../catalog.js";

type Product = { name: string; price: number };
const { PRODUCTS, SHIP } = catalog as {
  PRODUCTS: Product[];
  SHIP: { dhaka: number; outside: number; free: number };
};

export const AREAS = { dhaka: "Inside Dhaka", outside: "Outside Dhaka" } as const;
export const PAYMENT_METHODS = ["Cash on Delivery", "bKash", "Nagad"] as const;

const MAX_QTY_PER_ITEM = 20;
const MAX_LINES = 30;

export type ValidOrder = {
  items: { name: string; qty: number; price: number; lineTotal: number }[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  customerName: string;
  phone: string;
  address: string;
  area: (typeof AREAS)[keyof typeof AREAS];
  paymentMethod: (typeof PAYMENT_METHODS)[number];
};

/** Collapses whitespace and strips control characters. */
function clean(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return v.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max + 1);
}

/**
 * Accepts 01XXXXXXXXX, +8801XXXXXXXXX or 8801XXXXXXXXX (spaces/dashes allowed, Bangla digits allowed)
 * and returns the 11-digit local form, or null if it is not a valid Bangladesh mobile number.
 */
export function normalizeBdPhone(v: unknown): string | null {
  if (typeof v !== "string") return null;
  let s = v.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6)).replace(/[\s\-().]/g, "");
  if (s.startsWith("+")) s = s.slice(1);
  if (s.startsWith("880")) s = s.slice(2);
  return /^01[3-9]\d{8}$/.test(s) ? s : null;
}

export function validateOrder(body: unknown): { ok: true; order: ValidOrder } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

  // Items: merge duplicates, look up the real price for each product
  const qtyByName = new Map<string, number>();
  if (!Array.isArray(b.items) || b.items.length === 0) {
    errors.push("Your cart is empty.");
  } else if (b.items.length > MAX_LINES) {
    errors.push("Too many items in one order.");
  } else {
    for (const raw of b.items) {
      const it = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
      const product = PRODUCTS.find((p) => p.name === it.name);
      const qty = it.qty;
      if (!product) {
        errors.push("One of the products in your cart is no longer available. Please refresh the page.");
        break;
      }
      if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1) {
        errors.push(`Invalid quantity for ${product.name}.`);
        break;
      }
      qtyByName.set(product.name, (qtyByName.get(product.name) ?? 0) + qty);
    }
    for (const [name, qty] of qtyByName) {
      if (qty > MAX_QTY_PER_ITEM) errors.push(`Maximum ${MAX_QTY_PER_ITEM} pieces of ${name} per order.`);
    }
  }

  const customerName = clean(b.name, 80);
  if (customerName.length < 2) errors.push("Please enter your full name.");
  else if (customerName.length > 80) errors.push("Name is too long.");

  const phone = normalizeBdPhone(b.phone);
  if (!phone) errors.push("Please enter a valid Bangladesh mobile number (e.g. 01712345678).");

  const address = clean(b.address, 300);
  if (address.length < 8) errors.push("Please enter your full delivery address.");
  else if (address.length > 300) errors.push("Address is too long.");

  const areaKey = b.area;
  if (areaKey !== "dhaka" && areaKey !== "outside") errors.push("Please choose Inside or Outside Dhaka.");

  const paymentMethod = PAYMENT_METHODS.find((m) => m === b.payment);
  if (!paymentMethod) errors.push("Please choose a payment method.");

  if (errors.length) return { ok: false, errors };

  const items = [...qtyByName].map(([name, qty]) => {
    const price = PRODUCTS.find((p) => p.name === name)!.price;
    return { name, qty, price, lineTotal: price * qty };
  });
  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const deliveryCharge = subtotal >= SHIP.free ? 0 : areaKey === "dhaka" ? SHIP.dhaka : SHIP.outside;

  return {
    ok: true,
    order: {
      items,
      subtotal,
      deliveryCharge,
      total: subtotal + deliveryCharge,
      customerName,
      phone: phone!,
      address,
      area: AREAS[areaKey as keyof typeof AREAS],
      paymentMethod: paymentMethod!,
    },
  };
}
