ALTER TABLE "items" DROP CONSTRAINT "items_by";--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_by" CHECK ("items"."by" in ('rod', 'trap', 'net', 'bird'));