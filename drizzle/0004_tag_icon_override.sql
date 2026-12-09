-- `tags.icon` now means "manual override"; NULL means the icon is matched from
-- the tag's text at render time (lib/tag-icons.ts). Existing values came from a
-- small hardcoded default map, so clear them and let every tag auto-match.
UPDATE "tags" SET "icon" = NULL;
