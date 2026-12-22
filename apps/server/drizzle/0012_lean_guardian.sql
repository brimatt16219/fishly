CREATE TABLE "tanks" (
	"player_id" uuid NOT NULL,
	"tank_id" text NOT NULL,
	"habitat" text NOT NULL,
	"plants" text[] DEFAULT '{}'::text[] NOT NULL,
	"ornaments" text[] DEFAULT '{}'::text[] NOT NULL,
	"light" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tanks_player_id_tank_id_pk" PRIMARY KEY("player_id","tank_id")
);
--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "tank_id" text;--> statement-breakpoint
ALTER TABLE "tanks" ADD CONSTRAINT "tanks_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;