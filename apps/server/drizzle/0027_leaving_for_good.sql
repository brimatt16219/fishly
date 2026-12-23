CREATE TABLE "bars" (
	"hash" text NOT NULL,
	"kind" text NOT NULL,
	"why" text NOT NULL,
	"until" timestamp with time zone,
	"kept_until" timestamp with time zone NOT NULL,
	CONSTRAINT "bars_hash_kind_pk" PRIMARY KEY("hash","kind"),
	CONSTRAINT "bars_kinds" CHECK ("bars"."kind" in ('ban', 'suspension', 'mute'))
);
--> statement-breakpoint
ALTER TABLE "reports" DROP CONSTRAINT "reports_reporter_id_players_id_fk";
--> statement-breakpoint
ALTER TABLE "reports" ALTER COLUMN "reporter_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "leaves_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_reporter_id_players_id_fk" FOREIGN KEY ("reporter_id") REFERENCES "public"."players"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "players_leaving" ON "players" USING btree ("leaves_at") WHERE "players"."leaves_at" is not null;