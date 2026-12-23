-- One of each thing owned once: before the page a player has open was kept to one, two could
-- each save the same charm. A second copy does nothing, so nobody loses anything by this.
DELETE FROM "items" a USING "items" b
WHERE a."kind" IN ('rod', 'bobber', 'charm', 'boat', 'bag', 'habitat')
  AND a."player_id" = b."player_id" AND a."kind" = b."kind" AND a."content_id" = b."content_id"
  AND (a."created_at", a."id") > (b."created_at", b."id");
