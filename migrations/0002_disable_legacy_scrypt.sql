-- scrypt dépasse le budget CPU du plan Workers Free.
-- Les comptes concernés utilisent leur session existante ou leur clé de récupération.
UPDATE users SET password_hash = NULL WHERE password_hash LIKE 'scrypt$%';
