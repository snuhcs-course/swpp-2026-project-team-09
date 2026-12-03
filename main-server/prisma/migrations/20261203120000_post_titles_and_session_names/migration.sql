-- A post's own title and each session's name, from which the sittings' titles are computed. Old rows stay empty.
ALTER TABLE "source_posts" ADD COLUMN "title" TEXT;

ALTER TABLE "source_post_sessions" ADD COLUMN "name" TEXT;
