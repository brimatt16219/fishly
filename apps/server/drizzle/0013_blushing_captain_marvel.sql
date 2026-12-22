CREATE TABLE "guest_stickers" (
	"owner_id" uuid NOT NULL,
	"visitor_id" uuid NOT NULL,
	"day" date NOT NULL,
	"sticker" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "guest_stickers_owner_id_visitor_id_day_pk" PRIMARY KEY("owner_id","visitor_id","day")
);
--> statement-breakpoint
CREATE TABLE "halls" (
	"player_id" uuid PRIMARY KEY NOT NULL,
	"open" boolean DEFAULT true NOT NULL,
	"coins" double precision DEFAULT 0 NOT NULL,
	"xp" double precision DEFAULT 0 NOT NULL,
	"bait" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"hours" double precision DEFAULT 0 NOT NULL,
	"settled_at" timestamp with time zone DEFAULT now() NOT NULL,
	"food" text,
	"fed_until" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "guest_stickers" ADD CONSTRAINT "guest_stickers_owner_id_players_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guest_stickers" ADD CONSTRAINT "guest_stickers_visitor_id_players_id_fk" FOREIGN KEY ("visitor_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "halls" ADD CONSTRAINT "halls_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "guest_stickers_owner" ON "guest_stickers" USING btree ("owner_id","created_at");--> statement-breakpoint
CREATE INDEX "players_last_seen" ON "players" USING btree ("last_seen_at");