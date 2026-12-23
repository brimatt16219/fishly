CREATE TABLE "notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"text" text NOT NULL,
	"place" text NOT NULL,
	"x" integer NOT NULL,
	"z" integer NOT NULL,
	"level" smallint NOT NULL,
	"device" text NOT NULL,
	"read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notes_devices" CHECK ("notes"."device" in ('phone', 'tablet', 'computer'))
);
--> statement-breakpoint
CREATE TABLE "owner_log" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "owner_log_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"by_id" text NOT NULL,
	"did" text NOT NULL,
	"player_id" uuid,
	"about" jsonb DEFAULT '{}'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sanctions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"player_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"why" text NOT NULL,
	"said" text DEFAULT '' NOT NULL,
	"given_at" timestamp with time zone DEFAULT now() NOT NULL,
	"until" timestamp with time zone,
	"read_at" timestamp with time zone,
	"lifted_at" timestamp with time zone,
	"taken" jsonb,
	CONSTRAINT "sanctions_kinds" CHECK ("sanctions"."kind" in ('warning', 'mute', 'boards', 'gains', 'name', 'suspension', 'ban')),
	CONSTRAINT "sanctions_whys" CHECK ("sanctions"."why" in ('rude', 'personal', 'spam', 'name', 'cheating', 'other')),
	CONSTRAINT "sanctions_ends" CHECK (("sanctions"."kind" in ('mute', 'suspension')) = ("sanctions"."until" is not null))
);
--> statement-breakpoint
CREATE TABLE "tallies" (
	"day" date NOT NULL,
	"kind" text NOT NULL,
	"about" text DEFAULT '' NOT NULL,
	"count" integer NOT NULL,
	CONSTRAINT "tallies_day_kind_about_pk" PRIMARY KEY("day","kind","about"),
	CONSTRAINT "tallies_count" CHECK ("tallies"."count" > 0)
);
--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "closed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "sanctions" ADD CONSTRAINT "sanctions_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "notes_created" ON "notes" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "owner_log_player" ON "owner_log" USING btree ("player_id");--> statement-breakpoint
CREATE INDEX "sanctions_player" ON "sanctions" USING btree ("player_id");