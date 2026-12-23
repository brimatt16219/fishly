CREATE TABLE "beds" (
	"player_id" uuid PRIMARY KEY NOT NULL,
	"fish_id" text NOT NULL,
	"planted_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "beds" ADD CONSTRAINT "beds_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;