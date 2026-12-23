CREATE TABLE "boss_records" (
	"player_id" uuid NOT NULL,
	"boss_id" text NOT NULL,
	"wins" integer DEFAULT 0 NOT NULL,
	"shards" integer DEFAULT 0 NOT NULL,
	"coated" smallint DEFAULT 0 NOT NULL,
	"fewest_hits" smallint DEFAULT 0 NOT NULL,
	"last_fight" uuid NOT NULL,
	"first_won_at" timestamp with time zone,
	CONSTRAINT "boss_records_player_id_boss_id_pk" PRIMARY KEY("player_id","boss_id"),
	CONSTRAINT "boss_records_not_negative" CHECK ("boss_records"."shards" >= 0 and "boss_records"."coated" >= 0)
);
--> statement-breakpoint
ALTER TABLE "boss_records" ADD CONSTRAINT "boss_records_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;