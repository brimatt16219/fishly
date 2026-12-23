CREATE TABLE "book_standings" (
	"player_id" uuid PRIMARY KEY NOT NULL,
	"species" smallint NOT NULL,
	"tiers" smallint NOT NULL,
	"reached_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "guild_asks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"guild_id" uuid NOT NULL,
	"player_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"by_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "guild_asks_once" UNIQUE("guild_id","player_id","kind")
);
--> statement-breakpoint
CREATE TABLE "guild_decor" (
	"guild_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"content_id" text NOT NULL,
	"count" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "guild_decor_guild_id_kind_content_id_pk" PRIMARY KEY("guild_id","kind","content_id")
);
--> statement-breakpoint
CREATE TABLE "guild_gifts" (
	"player_id" uuid NOT NULL,
	"month" text NOT NULL,
	"gift_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "guild_gifts_player_id_month_gift_id_pk" PRIMARY KEY("player_id","month","gift_id")
);
--> statement-breakpoint
CREATE TABLE "guild_members" (
	"player_id" uuid PRIMARY KEY NOT NULL,
	"guild_id" uuid NOT NULL,
	"rank" text DEFAULT 'member' NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "guild_members_rank" CHECK ("guild_members"."rank" in ('founder', 'officer', 'member'))
);
--> statement-breakpoint
CREATE TABLE "guild_news" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "guild_news_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"guild_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"player_id" uuid,
	"about" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "guild_parts" (
	"guild_id" uuid NOT NULL,
	"week" integer NOT NULL,
	"player_id" uuid NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	"taken_at" timestamp with time zone,
	CONSTRAINT "guild_parts_guild_id_week_player_id_pk" PRIMARY KEY("guild_id","week","player_id")
);
--> statement-breakpoint
CREATE TABLE "guild_results" (
	"month" text NOT NULL,
	"board" text NOT NULL,
	"place" smallint NOT NULL,
	"guild_id" uuid,
	"name" text NOT NULL,
	"tag" text NOT NULL,
	"crest" text NOT NULL,
	"value" bigint NOT NULL,
	"fish" jsonb,
	CONSTRAINT "guild_results_month_board_place_pk" PRIMARY KEY("month","board","place"),
	CONSTRAINT "guild_results_once" UNIQUE("month","board","guild_id")
);
--> statement-breakpoint
CREATE TABLE "guild_scores" (
	"guild_id" uuid NOT NULL,
	"month" text NOT NULL,
	"player_id" uuid NOT NULL,
	"points" integer DEFAULT 0 NOT NULL,
	"week" integer DEFAULT 0 NOT NULL,
	"week_points" integer DEFAULT 0 NOT NULL,
	"catches" integer DEFAULT 0 NOT NULL,
	"heaviest" integer DEFAULT 0 NOT NULL,
	"heaviest_fish" jsonb,
	"heaviest_at" timestamp with time zone,
	"rarest" integer DEFAULT 0 NOT NULL,
	"rarest_fish" jsonb,
	"rarest_at" timestamp with time zone,
	"put_out_at" timestamp with time zone,
	CONSTRAINT "guild_scores_guild_id_month_player_id_pk" PRIMARY KEY("guild_id","month","player_id")
);
--> statement-breakpoint
CREATE TABLE "guild_tanks" (
	"guild_id" uuid NOT NULL,
	"tank_id" text NOT NULL,
	"habitat" text NOT NULL,
	"plants" text[] DEFAULT '{}'::text[] NOT NULL,
	"ornaments" text[] DEFAULT '{}'::text[] NOT NULL,
	"light" text,
	CONSTRAINT "guild_tanks_guild_id_tank_id_pk" PRIMARY KEY("guild_id","tank_id")
);
--> statement-breakpoint
CREATE TABLE "guild_weeks" (
	"guild_id" uuid NOT NULL,
	"week" integer NOT NULL,
	"goal_id" text NOT NULL,
	"target" integer NOT NULL,
	"done" integer DEFAULT 0 NOT NULL,
	"reached_at" timestamp with time zone,
	CONSTRAINT "guild_weeks_guild_id_week_pk" PRIMARY KEY("guild_id","week")
);
--> statement-breakpoint
CREATE TABLE "guilds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"name_key" text NOT NULL,
	"tag" text NOT NULL,
	"crest" text NOT NULL,
	"words" text[] DEFAULT '{}'::text[] NOT NULL,
	"joining" text DEFAULT 'request' NOT NULL,
	"hall_open" boolean DEFAULT true NOT NULL,
	"places" smallint DEFAULT 10 NOT NULL,
	"purse" bigint DEFAULT 0 NOT NULL,
	"best" integer DEFAULT 0 NOT NULL,
	"heir_id" uuid,
	"heir_at" timestamp with time zone,
	"renamed_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "guilds_purse_not_negative" CHECK ("guilds"."purse" >= 0),
	CONSTRAINT "guilds_joining" CHECK ("guilds"."joining" in ('open', 'request', 'closed'))
);
--> statement-breakpoint
CREATE TABLE "trophies" (
	"item_id" uuid PRIMARY KEY NOT NULL,
	"month" text NOT NULL,
	"board" text NOT NULL,
	"place" smallint NOT NULL,
	"guild" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "guild_id" uuid;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "guild_points" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "guild_left_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "book_standings" ADD CONSTRAINT "book_standings_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_asks" ADD CONSTRAINT "guild_asks_guild_id_guilds_id_fk" FOREIGN KEY ("guild_id") REFERENCES "public"."guilds"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_asks" ADD CONSTRAINT "guild_asks_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_asks" ADD CONSTRAINT "guild_asks_by_id_players_id_fk" FOREIGN KEY ("by_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_decor" ADD CONSTRAINT "guild_decor_guild_id_guilds_id_fk" FOREIGN KEY ("guild_id") REFERENCES "public"."guilds"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_gifts" ADD CONSTRAINT "guild_gifts_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_members" ADD CONSTRAINT "guild_members_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_members" ADD CONSTRAINT "guild_members_guild_id_guilds_id_fk" FOREIGN KEY ("guild_id") REFERENCES "public"."guilds"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_news" ADD CONSTRAINT "guild_news_guild_id_guilds_id_fk" FOREIGN KEY ("guild_id") REFERENCES "public"."guilds"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_news" ADD CONSTRAINT "guild_news_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_parts" ADD CONSTRAINT "guild_parts_guild_id_guilds_id_fk" FOREIGN KEY ("guild_id") REFERENCES "public"."guilds"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_parts" ADD CONSTRAINT "guild_parts_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_results" ADD CONSTRAINT "guild_results_guild_id_guilds_id_fk" FOREIGN KEY ("guild_id") REFERENCES "public"."guilds"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_scores" ADD CONSTRAINT "guild_scores_guild_id_guilds_id_fk" FOREIGN KEY ("guild_id") REFERENCES "public"."guilds"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_scores" ADD CONSTRAINT "guild_scores_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_tanks" ADD CONSTRAINT "guild_tanks_guild_id_guilds_id_fk" FOREIGN KEY ("guild_id") REFERENCES "public"."guilds"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guild_weeks" ADD CONSTRAINT "guild_weeks_guild_id_guilds_id_fk" FOREIGN KEY ("guild_id") REFERENCES "public"."guilds"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guilds" ADD CONSTRAINT "guilds_heir_id_players_id_fk" FOREIGN KEY ("heir_id") REFERENCES "public"."players"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trophies" ADD CONSTRAINT "trophies_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "book_standings_order" ON "book_standings" USING btree ("species" DESC NULLS LAST,"tiers" DESC NULLS LAST,"reached_at");--> statement-breakpoint
CREATE INDEX "guild_asks_player" ON "guild_asks" USING btree ("player_id");--> statement-breakpoint
CREATE INDEX "guild_members_guild" ON "guild_members" USING btree ("guild_id");--> statement-breakpoint
CREATE UNIQUE INDEX "guild_members_founder" ON "guild_members" USING btree ("guild_id") WHERE "guild_members"."rank" = 'founder';--> statement-breakpoint
CREATE INDEX "guild_news_guild" ON "guild_news" USING btree ("guild_id","id");--> statement-breakpoint
CREATE INDEX "guild_scores_month" ON "guild_scores" USING btree ("month");--> statement-breakpoint
CREATE INDEX "guild_scores_player" ON "guild_scores" USING btree ("player_id","week");--> statement-breakpoint
CREATE UNIQUE INDEX "guilds_name" ON "guilds" USING btree ("name_key") WHERE "guilds"."ended_at" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "guilds_tag" ON "guilds" USING btree ("tag") WHERE "guilds"."ended_at" is null;--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_guild_id_guilds_id_fk" FOREIGN KEY ("guild_id") REFERENCES "public"."guilds"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "items_guild" ON "items" USING btree ("guild_id") WHERE "items"."guild_id" is not null;--> statement-breakpoint
CREATE INDEX "species_progress_line" ON "species_progress" USING btree ("fish_id","line_grams" DESC NULLS LAST,"line_at") WHERE "species_progress"."line_grams" > 0;--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_guild_tank" CHECK ("items"."guild_id" is null or ("items"."kind" = 'fish' and "items"."tank_id" is not null));