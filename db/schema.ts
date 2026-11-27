import { index, integer, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export type OrderItem = { name: string; qty: number; price: number; lineTotal: number };

export const ORDER_STATUSES = ["New", "Confirmed", "Shipped", "Delivered", "Cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const orders = pgTable(
  "orders",
  {
    id: serial().primaryKey(),
    orderCode: text("order_code").notNull().unique(),
    items: jsonb().$type<OrderItem[]>().notNull(),
    subtotal: integer().notNull(),
    deliveryCharge: integer("delivery_charge").notNull(),
    total: integer().notNull(),
    customerName: text("customer_name").notNull(),
    phone: text().notNull(),
    address: text().notNull(),
    area: text().notNull(),
    paymentMethod: text("payment_method").notNull(),
    status: text().$type<OrderStatus>().notNull().default("New"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("orders_phone_idx").on(t.phone), index("orders_created_at_idx").on(t.createdAt)],
);
