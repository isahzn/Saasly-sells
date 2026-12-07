import type { Box, MessageRow, MessageSummary, NewMessage } from "./types";

const PAGE_SIZE = 25;

export async function listMessages(
  db: D1Database,
  direction: Box,
  query: string,
  page: number,
): Promise<{ messages: MessageSummary[]; hasNext: boolean; page: number }> {
  const safePage = Math.max(1, Math.floor(page));
  const offset = (safePage - 1) * PAGE_SIZE;
  const hasQuery = query.length > 0;
  const like = `%${query.replace(/[\\%_]/g, "\\$&")}%`;

  const filter = hasQuery
    ? `AND (
         subject LIKE ? ESCAPE '\\'
         OR from_addr LIKE ? ESCAPE '\\'
         OR COALESCE(from_name, '') LIKE ? ESCAPE '\\'
         OR COALESCE(text_body, '') LIKE ? ESCAPE '\\'
       )`
    : "";

  const sql = `
    SELECT id, direction, from_addr, from_name, to_addr, subject, created_at, read,
           substr(COALESCE(text_body, ''), 1, 500) AS preview
    FROM messages
    WHERE direction = ? ${filter}
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `;

  const statement = hasQuery
    ? db.prepare(sql).bind(direction, like, like, like, like, PAGE_SIZE + 1, offset)
    : db.prepare(sql).bind(direction, PAGE_SIZE + 1, offset);

  const result = await statement.all<MessageSummary>();
  const rows = result.results ?? [];

  return {
    messages: rows.slice(0, PAGE_SIZE),
    hasNext: rows.length > PAGE_SIZE,
    page: safePage,
  };
}

export async function getMessage(db: D1Database, id: string): Promise<MessageRow | null> {
  return db
    .prepare(
      `SELECT id, direction, from_addr, from_name, to_addr, subject, text_body, html_body,
              attachments, message_id, created_at, read, raw_size, truncated
       FROM messages
       WHERE id = ?`,
    )
    .bind(id)
    .first<MessageRow>();
}

export async function insertMessage(db: D1Database, message: NewMessage): Promise<void> {
  await db
    .prepare(
      `INSERT OR IGNORE INTO messages
         (id, direction, from_addr, from_name, to_addr, subject, text_body, html_body,
          attachments, message_id, created_at, read, raw_size, truncated)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      message.id,
      message.direction,
      message.from_addr,
      message.from_name,
      message.to_addr,
      message.subject,
      message.text_body,
      message.html_body,
      message.attachments,
      message.message_id,
      message.created_at,
      message.read,
      message.raw_size,
      message.truncated,
    )
    .run();
}

export async function markRead(db: D1Database, id: string): Promise<void> {
  await db.prepare("UPDATE messages SET read = 1 WHERE id = ?").bind(id).run();
}

export async function deleteMessage(db: D1Database, id: string): Promise<void> {
  await db.prepare("DELETE FROM messages WHERE id = ?").bind(id).run();
}
