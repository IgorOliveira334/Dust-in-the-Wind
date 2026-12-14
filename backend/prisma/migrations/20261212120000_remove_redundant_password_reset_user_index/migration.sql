-- The UNIQUE index on user_id already supports lookups by user_id.
-- Remove the older non-unique index to avoid maintaining duplicate indexes.
DROP INDEX IF EXISTS "password_reset_tokens_user_id_idx";
