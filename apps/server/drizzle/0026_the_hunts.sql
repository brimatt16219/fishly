CREATE TABLE "hunt_records" (
	"player_id" uuid NOT NULL,
	"hunt_id" text NOT NULL,
	"met" integer DEFAULT 0 NOT NULL,
	"landings" integer DEFAULT 0 NOT NULL,
	"last_visit" text NOT NULL,
	"first_landed_at" timestamp with time zone,
	"company" smallint DEFAULT 0 NOT NULL,
	"scored_week" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "hunt_records_player_id_hunt_id_pk" PRIMARY KEY("player_id","hunt_id"),
	CONSTRAINT "hunt_records_landings" CHECK ("hunt_records"."landings" between 0 and "hunt_records"."met")
);
--> statement-breakpoint
ALTER TABLE "hunt_records" ADD CONSTRAINT "hunt_records_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;