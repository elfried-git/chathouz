import { nowIso } from "./db.js";

export async function markConversationRead(env, userId, contactId) {
  const { results } = await env.DB.prepare(
    "SELECT id FROM messages WHERE to_user = ? AND from_user = ? AND deleted_at IS NULL AND read_at IS NULL"
  ).bind(userId, contactId).all();
  const messageIds = (results || []).map((row) => row.id);
  if (!messageIds.length) return null;

  const readAt = nowIso();
  await env.DB.batch([
    env.DB.prepare("UPDATE meta SET value = value + 1 WHERE key = 'message_revision'"),
    env.DB.prepare(
      "UPDATE messages SET read_at = ?, revision = (SELECT value FROM meta WHERE key = 'message_revision') " +
      "WHERE to_user = ? AND from_user = ? AND deleted_at IS NULL AND read_at IS NULL"
    ).bind(readAt, userId, contactId)
  ]);
  const cursor = await env.DB.prepare("SELECT value FROM meta WHERE key = 'message_revision'").first();
  return {
    readAt,
    messageIds,
    revision: cursor ? Number(cursor.value) : 0
  };
}

export function readEvent(contactId, userId, result) {
  return {
    type: "messages:read",
    with: contactId,
    by: userId,
    readAt: result.readAt,
    messageIds: result.messageIds,
    revision: result.revision
  };
}
