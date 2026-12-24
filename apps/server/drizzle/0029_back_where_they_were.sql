CREATE TABLE "rod_catches" (
	"player_id" uuid NOT NULL,
	"rod_id" text NOT NULL,
	"landed" integer NOT NULL,
	"special" integer DEFAULT 0 NOT NULL,
	"heaviest_grams" integer NOT NULL,
	"heaviest_fish" text NOT NULL,
	"since" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rod_catches_player_id_rod_id_pk" PRIMARY KEY("player_id","rod_id"),
	CONSTRAINT "rod_catches_special" CHECK ("rod_catches"."special" between 0 and "rod_catches"."landed")
);
--> statement-breakpoint
CREATE TABLE "seas" (
	"id" uuid PRIMARY KEY NOT NULL,
	"stir" double precision DEFAULT 0 NOT NULL,
	"gifted" double precision DEFAULT 0 NOT NULL,
	"oil" double precision DEFAULT 0 NOT NULL,
	"lantern_until" timestamp with time zone,
	"lamps" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"closed" boolean DEFAULT false NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ledger" DROP CONSTRAINT "ledger_change_not_zero";--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "whereabouts" jsonb;--> statement-breakpoint
ALTER TABLE "rod_catches" ADD CONSTRAINT "rod_catches_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger" ADD CONSTRAINT "ledger_change_not_zero" CHECK ("ledger"."change" <> 0 or "ledger"."reason" like 'mended: %');