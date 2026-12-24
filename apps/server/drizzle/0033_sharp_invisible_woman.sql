CREATE TABLE "pets" (
	"player_id" uuid NOT NULL,
	"kind_id" text NOT NULL,
	"visits" smallint DEFAULT 0 NOT NULL,
	"fed_at" timestamp with time zone,
	"grown" integer DEFAULT 0 NOT NULL,
	"strokes" integer DEFAULT 0 NOT NULL,
	"name" text DEFAULT '' NOT NULL,
	"hat" text DEFAULT '' NOT NULL,
	"along" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pets_player_id_kind_id_pk" PRIMARY KEY("player_id","kind_id"),
	CONSTRAINT "pets_counts" CHECK ("pets"."visits" >= 0 and "pets"."grown" >= 0 and "pets"."strokes" >= 0),
	CONSTRAINT "pets_name" CHECK (char_length("pets"."name") <= 16)
);
--> statement-breakpoint
ALTER TABLE "pets" ADD CONSTRAINT "pets_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "pets_along" ON "pets" USING btree ("player_id") WHERE "pets"."along";