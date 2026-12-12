-- Keep the newest reset token for each user before enforcing uniqueness.
-- This makes the migration safe even if older concurrent requests created duplicates.
WITH ranked_tokens AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY user_id
      ORDER BY created_at DESC, id DESC
    ) AS token_rank
  FROM password_reset_tokens
)
DELETE FROM password_reset_tokens AS tokens
USING ranked_tokens
WHERE tokens.id = ranked_tokens.id
  AND ranked_tokens.token_rank > 1;

CREATE UNIQUE INDEX "password_reset_tokens_user_id_key"
ON "password_reset_tokens"("user_id");
