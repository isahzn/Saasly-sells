import PostalMime from "postal-mime";
import { insertMessage } from "./db";
import type { Env } from "./types";

const MAX_MESSAGE_BYTES = 25 * 1024 * 1024;
const MAX_BODY_CHARS = 400_000;

export async function handleInbound(
  message: ForwardableEmailMessage,
  env: Env,
): Promise<void> {
  if (message.rawSize > MAX_MESSAGE_BYTES) {
    message.setReject("Message too large");
    return;
  }

  let parsed: Awaited<ReturnType<typeof PostalMime.parse>>;
  try {
    parsed = await PostalMime.parse(message.raw);
  } catch (error) {
    console.error("Could not parse inbound email", error);
    message.setReject("Message could not be parsed");
    return;
  }

  const text = cap(parsed.text ?? "");
  const html = cap(parsed.html ?? "", "\n\n[Message truncated by Saasly Mail.]");

  const attachments = (parsed.attachments ?? []).map((attachment) => ({
    filename: attachment.filename ?? "attachment",
    type: attachment.mimeType ?? "application/octet-stream",
    size:
      typeof attachment.content === "string"
        ? attachment.content.length
        : (attachment.content?.byteLength ?? 0),
  }));

  const parsedDate = parsed.date ? Date.parse(parsed.date) : Number.NaN;
  const createdAt = Number.isFinite(parsedDate) ? parsedDate : Date.now();
  const subject = (parsed.subject ?? "").replace(/[\r\n]+/g, " ").trim() || "(no subject)";
  const messageId =
    parsed.messageId ||
    message.headers.get("message-id") ||
    `<${crypto.randomUUID()}@${env.MAIL_DOMAIN}>`;

  await insertMessage(env.DB, {
    id: crypto.randomUUID(),
    direction: "in",
    from_addr: parsed.from?.address || message.from,
    from_name: parsed.from?.name || null,
    to_addr: parsed.to?.[0]?.address || message.to,
    subject,
    text_body: text.value || null,
    html_body: html.value || null,
    attachments: attachments.length > 0 ? JSON.stringify(attachments) : null,
    message_id: messageId,
    created_at: createdAt,
    read: 0,
    raw_size: message.rawSize,
    truncated: text.truncated || html.truncated ? 1 : 0,
  });
}

function cap(
  value: string,
  notice = "\n\n[Message truncated by Saasly Mail.]",
): { value: string; truncated: boolean } {
  if (value.length <= MAX_BODY_CHARS) {
    return { value, truncated: false };
  }
  return {
    value: `${value.slice(0, MAX_BODY_CHARS)}${notice}`,
    truncated: true,
  };
}
