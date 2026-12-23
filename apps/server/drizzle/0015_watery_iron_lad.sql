CREATE TABLE "quests" (
	"player_id" uuid NOT NULL,
	"quest_id" text NOT NULL,
	"step" smallint DEFAULT 0 NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	"found" text[] DEFAULT '{}'::text[] NOT NULL,
	"done_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "quests_player_id_quest_id_pk" PRIMARY KEY("player_id","quest_id")
);
--> statement-breakpoint
CREATE TABLE "requests" (
	"player_id" uuid NOT NULL,
	"person_id" text NOT NULL,
	"fish_id" text,
	"done" integer DEFAULT 0 NOT NULL,
	"rest_until" timestamp with time zone,
	CONSTRAINT "requests_player_id_person_id_pk" PRIMARY KEY("player_id","person_id")
);
--> statement-breakpoint
ALTER TABLE "quests" ADD CONSTRAINT "quests_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requests" ADD CONSTRAINT "requests_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;