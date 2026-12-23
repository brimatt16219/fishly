CREATE TABLE "friends" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"low_id" uuid NOT NULL,
	"high_id" uuid NOT NULL,
	"asked_by" uuid NOT NULL,
	"state" text DEFAULT 'asked' NOT NULL,
	"since" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "friends_pair" UNIQUE("low_id","high_id"),
	CONSTRAINT "friends_order" CHECK ("friends"."low_id" < "friends"."high_id"),
	CONSTRAINT "friends_asker" CHECK ("friends"."asked_by" in ("friends"."low_id", "friends"."high_id")),
	CONSTRAINT "friends_state" CHECK ("friends"."state" in ('asked', 'friends', 'declined', 'ended'))
);
--> statement-breakpoint
CREATE TABLE "switches" (
	"name" text PRIMARY KEY NOT NULL,
	"off" boolean DEFAULT false NOT NULL,
	"since" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "trades" (
	"id" uuid PRIMARY KEY NOT NULL,
	"a_id" uuid NOT NULL,
	"b_id" uuid NOT NULL,
	"gave_a" jsonb NOT NULL,
	"gave_b" jsonb NOT NULL,
	"item_ids" uuid[] NOT NULL,
	"worth_a" bigint NOT NULL,
	"worth_b" bigint NOT NULL,
	"made_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "trades_two_players" CHECK ("trades"."a_id" <> "trades"."b_id")
);
--> statement-breakpoint
CREATE TABLE "watch" (
	"player_id" uuid PRIMARY KEY NOT NULL,
	"numbers" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"state" text DEFAULT 'none' NOT NULL,
	"since" timestamp with time zone DEFAULT now() NOT NULL,
	"until" timestamp with time zone,
	"signs" text[] DEFAULT '{}'::text[] NOT NULL,
	"found" jsonb,
	"fights" jsonb,
	"fights_from" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "watch_states" CHECK ("watch"."state" in ('none', 'watched', 'limited', 'cleared'))
);
--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "traded_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "caught_by" uuid;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "privacy" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "kind" text DEFAULT 'chat' NOT NULL;--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "about" jsonb;--> statement-breakpoint
ALTER TABLE "friends" ADD CONSTRAINT "friends_low_id_players_id_fk" FOREIGN KEY ("low_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "friends" ADD CONSTRAINT "friends_high_id_players_id_fk" FOREIGN KEY ("high_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "watch" ADD CONSTRAINT "watch_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "friends_high" ON "friends" USING btree ("high_id");--> statement-breakpoint
CREATE INDEX "trades_a" ON "trades" USING btree ("a_id","made_at");--> statement-breakpoint
CREATE INDEX "trades_b" ON "trades" USING btree ("b_id","made_at");--> statement-breakpoint
CREATE INDEX "trades_items" ON "trades" USING gin ("item_ids");--> statement-breakpoint
CREATE INDEX "watch_state" ON "watch" USING btree ("state") WHERE "watch"."state" <> 'none';--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_caught_by_players_id_fk" FOREIGN KEY ("caught_by") REFERENCES "public"."players"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "items_caught_by" ON "items" USING btree ("caught_by") WHERE "items"."caught_by" is not null;--> statement-breakpoint
-- The watch for scripts only watches until the owner has read its list for some weeks.
INSERT INTO "switches" ("name", "off") VALUES ('limits', true);
