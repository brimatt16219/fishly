CREATE TABLE "stock" (
	"player_id" uuid NOT NULL,
	"content_id" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	"fished" integer DEFAULT 0 NOT NULL,
	"since" integer DEFAULT 0 NOT NULL,
	"known" boolean DEFAULT false NOT NULL,
	CONSTRAINT "stock_player_id_content_id_pk" PRIMARY KEY("player_id","content_id"),
	CONSTRAINT "stock_count_in_range" CHECK ("stock"."count" between 0 and 999),
	CONSTRAINT "stock_since_not_negative" CHECK ("stock"."since" >= 0 and "stock"."fished" >= 0)
);
--> statement-breakpoint
CREATE TABLE "stock_log" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "stock_log_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"player_id" uuid NOT NULL,
	"content_id" text NOT NULL,
	"change" integer NOT NULL,
	"reason" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "stock_log_change_not_zero" CHECK ("stock_log"."change" <> 0)
);
--> statement-breakpoint
CREATE TABLE "traps" (
	"player_id" uuid NOT NULL,
	"place" smallint NOT NULL,
	"kind_id" text NOT NULL,
	"area" text NOT NULL,
	"habitat" text NOT NULL,
	"x" double precision NOT NULL,
	"z" double precision NOT NULL,
	"seed" bigint NOT NULL,
	"since" timestamp with time zone NOT NULL,
	"left_at" timestamp with time zone[] DEFAULT '{}'::timestamptz[] NOT NULL,
	"taken" integer DEFAULT 0 NOT NULL,
	"bait_id" text,
	"bait_left" smallint DEFAULT 0 NOT NULL,
	CONSTRAINT "traps_player_id_place_pk" PRIMARY KEY("player_id","place"),
	CONSTRAINT "traps_place" CHECK ("traps"."place" between 1 and 4),
	CONSTRAINT "traps_taken" CHECK ("traps"."taken" >= 0),
	CONSTRAINT "traps_left" CHECK (cardinality("traps"."left_at") <= 5),
	CONSTRAINT "traps_bait" CHECK ("traps"."bait_left" between 0 and 20)
);
--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "by" text DEFAULT 'rod' NOT NULL;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "net_id" text;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "recipe_id" text;--> statement-breakpoint
ALTER TABLE "stock" ADD CONSTRAINT "stock_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_log" ADD CONSTRAINT "stock_log_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "traps" ADD CONSTRAINT "traps_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "stock_log_player" ON "stock_log" USING btree ("player_id");--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_by" CHECK ("items"."by" in ('rod', 'trap', 'net'));