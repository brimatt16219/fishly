CREATE TABLE "bait" (
	"player_id" uuid NOT NULL,
	"bait_id" text NOT NULL,
	"count" integer NOT NULL,
	CONSTRAINT "bait_player_id_bait_id_pk" PRIMARY KEY("player_id","bait_id"),
	CONSTRAINT "bait_count_not_negative" CHECK ("bait"."count" >= 0)
);
--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "bait_id" text;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "bobber_id" text;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "charms" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "bait" ADD CONSTRAINT "bait_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;