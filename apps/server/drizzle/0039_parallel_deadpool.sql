CREATE TABLE "day_catches" (
	"day" text NOT NULL,
	"player_id" uuid NOT NULL,
	"fish_id" text NOT NULL,
	"grams" integer NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "day_catches_day_player_id_pk" PRIMARY KEY("day","player_id"),
	CONSTRAINT "day_catches_grams" CHECK ("day_catches"."grams" > 0)
);
--> statement-breakpoint
CREATE TABLE "sea_goals" (
	"week" integer PRIMARY KEY NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	"helpers" integer DEFAULT 0 NOT NULL,
	"needs" integer NOT NULL,
	"reached_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "day_catches" ADD CONSTRAINT "day_catches_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "day_catches_heaviest" ON "day_catches" USING btree ("day","grams" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "day_catches_player" ON "day_catches" USING btree ("player_id");