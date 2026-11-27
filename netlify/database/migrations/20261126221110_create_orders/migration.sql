CREATE TABLE "orders" (
	"id" serial PRIMARY KEY,
	"order_code" text NOT NULL UNIQUE,
	"items" jsonb NOT NULL,
	"subtotal" integer NOT NULL,
	"delivery_charge" integer NOT NULL,
	"total" integer NOT NULL,
	"customer_name" text NOT NULL,
	"phone" text NOT NULL,
	"address" text NOT NULL,
	"area" text NOT NULL,
	"payment_method" text NOT NULL,
	"status" text DEFAULT 'New' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "orders_phone_idx" ON "orders" ("phone");--> statement-breakpoint
CREATE INDEX "orders_created_at_idx" ON "orders" ("created_at");