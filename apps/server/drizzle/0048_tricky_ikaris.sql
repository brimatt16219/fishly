ALTER TABLE "players" DROP CONSTRAINT "players_account_id_unique";--> statement-breakpoint
ALTER TABLE "blocks" DROP CONSTRAINT "blocks_blocker_id_players_id_fk";
--> statement-breakpoint
ALTER TABLE "blocks" DROP CONSTRAINT "blocks_blocked_id_players_id_fk";
--> statement-breakpoint
ALTER TABLE "friends" DROP CONSTRAINT "friends_low_id_players_id_fk";
--> statement-breakpoint
ALTER TABLE "friends" DROP CONSTRAINT "friends_high_id_players_id_fk";
--> statement-breakpoint
ALTER TABLE "sanctions" DROP CONSTRAINT "sanctions_player_id_players_id_fk";
--> statement-breakpoint
ALTER TABLE "sanctions" ALTER COLUMN "player_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "playing" uuid;--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "privacy" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "leaves_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "friend_links" ADD COLUMN "account_id" uuid;--> statement-breakpoint
ALTER TABLE "sanctions" ADD COLUMN "account_id" uuid;--> statement-breakpoint
-- Until now one account had one player: what was of the player is of the account from here on.
UPDATE "accounts" a SET "playing" = p."id", "privacy" = p."privacy", "leaves_at" = p."leaves_at" FROM "players" p WHERE p."account_id" = a."id";--> statement-breakpoint
-- That day was the account's. A player's own means only that character from now on.
UPDATE "players" SET "leaves_at" = NULL WHERE "leaves_at" IS NOT NULL;--> statement-breakpoint
UPDATE "sanctions" s SET "account_id" = p."account_id" FROM "players" p WHERE p."id" = s."player_id";--> statement-breakpoint
UPDATE "friend_links" l SET "account_id" = p."account_id" FROM "players" p WHERE p."id" = l."player_id";--> statement-breakpoint
UPDATE "blocks" b SET "blocker_id" = x."account_id", "blocked_id" = y."account_id" FROM "players" x, "players" y WHERE x."id" = b."blocker_id" AND y."id" = b."blocked_id";--> statement-breakpoint
UPDATE "friends" f SET "low_id" = least(x."account_id", y."account_id"), "high_id" = greatest(x."account_id", y."account_id"), "asked_by" = CASE WHEN f."asked_by" = x."id" THEN x."account_id" ELSE y."account_id" END FROM "players" x, "players" y WHERE x."id" = f."low_id" AND y."id" = f."high_id";--> statement-breakpoint
ALTER TABLE "friend_links" ALTER COLUMN "account_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "sanctions" ALTER COLUMN "account_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "friend_links" DROP COLUMN "player_id";--> statement-breakpoint
ALTER TABLE "friend_links" ADD PRIMARY KEY ("account_id");--> statement-breakpoint
ALTER TABLE "blocks" ADD CONSTRAINT "blocks_blocker_id_accounts_id_fk" FOREIGN KEY ("blocker_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blocks" ADD CONSTRAINT "blocks_blocked_id_accounts_id_fk" FOREIGN KEY ("blocked_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "friend_links" ADD CONSTRAINT "friend_links_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "friends" ADD CONSTRAINT "friends_low_id_accounts_id_fk" FOREIGN KEY ("low_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "friends" ADD CONSTRAINT "friends_high_id_accounts_id_fk" FOREIGN KEY ("high_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sanctions" ADD CONSTRAINT "sanctions_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sanctions" ADD CONSTRAINT "sanctions_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "accounts_leaving" ON "accounts" USING btree ("leaves_at") WHERE "accounts"."leaves_at" is not null;--> statement-breakpoint
CREATE INDEX "players_account" ON "players" USING btree ("account_id");--> statement-breakpoint
CREATE INDEX "sanctions_account" ON "sanctions" USING btree ("account_id");--> statement-breakpoint
ALTER TABLE "players" DROP COLUMN "privacy";