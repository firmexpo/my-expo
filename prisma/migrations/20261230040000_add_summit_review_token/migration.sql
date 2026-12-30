ALTER TABLE "summits" ADD COLUMN "reviewToken" VARCHAR(191);

CREATE UNIQUE INDEX "summits_reviewToken_key" ON "summits"("reviewToken");
