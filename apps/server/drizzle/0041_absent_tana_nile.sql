CREATE TABLE "crates" (
	"player_id" uuid NOT NULL,
	"crate_id" text NOT NULL,
	"opened" integer NOT NULL,
	CONSTRAINT "crates_player_id_crate_id_pk" PRIMARY KEY("player_id","crate_id"),
	CONSTRAINT "crates_opened" CHECK ("crates"."opened" > 0)
);
--> statement-breakpoint
CREATE TABLE "stall_goods" (
	"id" uuid PRIMARY KEY NOT NULL,
	"seller_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"content_id" text NOT NULL,
	"count" integer NOT NULL,
	"price" bigint NOT NULL,
	"worth" bigint NOT NULL,
	"item_id" uuid,
	"fish" jsonb,
	"caught_by" uuid,
	"traded_at" timestamp with time zone,
	"landed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "stall_goods_item_id_unique" UNIQUE("item_id"),
	CONSTRAINT "stall_goods_price" CHECK ("stall_goods"."price" > 0 and "stall_goods"."count" > 0),
	CONSTRAINT "stall_goods_fish" CHECK (("stall_goods"."kind" = 'fish') = ("stall_goods"."item_id" is not null and "stall_goods"."fish" is not null))
);
--> statement-breakpoint
CREATE TABLE "stall_sales" (
	"id" uuid PRIMARY KEY NOT NULL,
	"seller_id" uuid NOT NULL,
	"buyer_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"content_id" text NOT NULL,
	"count" integer NOT NULL,
	"item_id" uuid,
	"fish" jsonb,
	"price" bigint NOT NULL,
	"fee" bigint NOT NULL,
	"worth" bigint NOT NULL,
	"sold_at" timestamp with time zone DEFAULT now() NOT NULL,
	"paid_at" timestamp with time zone,
	CONSTRAINT "stall_sales_two_players" CHECK ("stall_sales"."seller_id" <> "stall_sales"."buyer_id"),
	CONSTRAINT "stall_sales_fee" CHECK ("stall_sales"."fee" >= 0 and "stall_sales"."fee" <= "stall_sales"."price")
);
--> statement-breakpoint
ALTER TABLE "crates" ADD CONSTRAINT "crates_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stall_goods" ADD CONSTRAINT "stall_goods_seller_id_players_id_fk" FOREIGN KEY ("seller_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stall_goods" ADD CONSTRAINT "stall_goods_caught_by_players_id_fk" FOREIGN KEY ("caught_by") REFERENCES "public"."players"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "stall_goods_seller" ON "stall_goods" USING btree ("seller_id");--> statement-breakpoint
CREATE INDEX "stall_goods_caught_by" ON "stall_goods" USING btree ("caught_by") WHERE "stall_goods"."caught_by" is not null;--> statement-breakpoint
CREATE INDEX "stall_goods_newest" ON "stall_goods" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "stall_sales_seller" ON "stall_sales" USING btree ("seller_id","sold_at");--> statement-breakpoint
CREATE INDEX "stall_sales_buyer" ON "stall_sales" USING btree ("buyer_id","sold_at");--> statement-breakpoint
CREATE INDEX "stall_sales_when" ON "stall_sales" USING btree ("sold_at");--> statement-breakpoint
CREATE INDEX "stall_sales_due" ON "stall_sales" USING btree ("seller_id") WHERE "stall_sales"."paid_at" is null;--> statement-breakpoint
CREATE INDEX "stall_sales_item" ON "stall_sales" USING btree ("item_id") WHERE "stall_sales"."item_id" is not null;