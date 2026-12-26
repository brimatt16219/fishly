CREATE TABLE "lost_fish" (
	"id" uuid PRIMARY KEY NOT NULL,
	"player_id" uuid NOT NULL,
	"fish_id" text NOT NULL,
	"grams" integer NOT NULL,
	"size" text NOT NULL,
	"rarity" text NOT NULL,
	"splash" smallint NOT NULL,
	"how" text NOT NULL,
	"area" text NOT NULL,
	"habitat" text NOT NULL,
	"lost_at" timestamp with time zone NOT NULL,
	"said" text[] DEFAULT '{}'::text[] NOT NULL,
	"told_at" timestamp with time zone,
	"landed_at" timestamp with time zone,
	CONSTRAINT "lost_fish_grams" CHECK ("lost_fish"."grams" > 0),
	CONSTRAINT "lost_fish_splash" CHECK ("lost_fish"."splash" between 1 and 3),
	CONSTRAINT "lost_fish_how" CHECK ("lost_fish"."how" in ('slipped', 'missed')),
	CONSTRAINT "lost_fish_said" CHECK (cardinality("lost_fish"."said") <= 3),
	CONSTRAINT "lost_fish_landed" CHECK ("lost_fish"."landed_at" is null or "lost_fish"."told_at" is not null)
);
--> statement-breakpoint
ALTER TABLE "lost_fish" ADD CONSTRAINT "lost_fish_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "lost_fish_player" ON "lost_fish" USING btree ("player_id");