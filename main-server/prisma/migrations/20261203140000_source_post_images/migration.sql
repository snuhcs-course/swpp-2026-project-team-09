-- The addresses of a post's poster images (P05-134). Posts stored before have none.
ALTER TABLE "source_posts" ADD COLUMN "images" TEXT[] DEFAULT ARRAY[]::TEXT[];
