export interface Env {
  DB: D1Database;
  EMAIL: EmailBinding;
  MAIL_DOMAIN: string;
  MAIL_FROM: string;
  MAIL_NAME: string;
  MAIL_USERNAME?: string;
  MAIL_PASSWORD?: string;
}

export interface EmailBinding {
  send(message: OutboundMessage): Promise<{ messageId: string }>;
}

export interface OutboundMessage {
  from: string | { email: string; name: string };
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
}

export type Box = "in" | "out";

export interface MessageSummary {
  id: string;
  direction: Box;
  from_addr: string;
  from_name: string | null;
  to_addr: string;
  subject: string;
  created_at: number;
  read: number;
  preview: string;
}

export interface MessageRow {
  id: string;
  direction: Box;
  from_addr: string;
  from_name: string | null;
  to_addr: string;
  subject: string;
  text_body: string | null;
  html_body: string | null;
  attachments: string | null;
  message_id: string | null;
  created_at: number;
  read: number;
  raw_size: number;
  truncated: number;
}

export interface NewMessage {
  id: string;
  direction: Box;
  from_addr: string;
  from_name: string | null;
  to_addr: string;
  subject: string;
  text_body: string | null;
  html_body: string | null;
  attachments: string | null;
  message_id: string | null;
  created_at: number;
  read: number;
  raw_size: number;
  truncated: number;
}

export interface AttachmentInfo {
  filename: string;
  type: string;
  size: number;
}
