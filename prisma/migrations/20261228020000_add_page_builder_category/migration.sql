-- Additive migration: preserve every existing page row and default it to General.
ALTER TABLE "page_builder_pages"
ADD COLUMN "category" VARCHAR(80) NOT NULL DEFAULT 'General';

-- Assign existing linked pages to the matching category without deleting data.
UPDATE "page_builder_pages" AS "page"
SET "category" = 'Summits'
WHERE EXISTS (
    SELECT 1
    FROM "summits"
    WHERE "summits"."pageId" = "page"."id"
);

UPDATE "page_builder_pages" AS "page"
SET "category" = 'Launches'
WHERE "page"."category" = 'General'
  AND EXISTS (
      SELECT 1
      FROM "launches"
      WHERE "launches"."pageId" = "page"."id"
  );

CREATE INDEX "page_builder_pages_category_idx"
ON "page_builder_pages"("category");
