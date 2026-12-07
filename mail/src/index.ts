import {
  deleteMessage,
  getMessage,
  insertMessage,
  listMessages,
  markRead,
} from "./db";
import { handleInbound } from "./inbound";
import type { Box, Env } from "./types";
import {
  htmlResponse,
  isSameOrigin,
  isValidEmail,
  parseBasicAuth,
  redirect,
  safeEqual,
} from "./util";
import {
  composePage,
  errorPage,
  inboxPage,
  messagePage,
  setupPage,
} from "./views";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return Response.json({ ok: true });
    }
    if (url.pathname === "/favicon.ico") {
      return new Response(null, { status: 204 });
    }

    if (!env.MAIL_USERNAME || !env.MAIL_PASSWORD || !env.MAIL_FROM) {
      return htmlResponse(setupPage(env), 503);
    }

    const credentials = parseBasicAuth(request);
    const authorized =
      credentials !== null &&
      (await safeEqual(credentials.username, env.MAIL_USERNAME)) &&
      (await safeEqual(credentials.password, env.MAIL_PASSWORD));

    if (!authorized) {
      return new Response("Authentication required.", {
        status: 401,
        headers: {
          "WWW-Authenticate": 'Basic realm="Saasly Mail", charset="UTF-8"',
          "Cache-Control": "no-store",
        },
      });
    }

    if (request.method === "POST" && !isSameOrigin(request)) {
      return new Response("Cross-origin request blocked.", { status: 403 });
    }

    try {
      return await route(request, env, url);
    } catch (error) {
      console.error("Unhandled mailbox error", error);
      return htmlResponse(
        errorPage(env, "Something broke", "The request failed. Check the Worker logs."),
        500,
      );
    }
  },

  async email(message: ForwardableEmailMessage, env: Env): Promise<void> {
    await handleInbound(message, env);
  },
} satisfies ExportedHandler<Env>;

async function route(request: Request, env: Env, url: URL): Promise<Response> {
  const { pathname } = url;

  if (request.method === "GET" && pathname === "/") {
    const requested = url.searchParams.get("box");
    const box: Box = requested === "sent" || requested === "out" ? "out" : "in";
    const query = (url.searchParams.get("q") ?? "").trim().slice(0, 100);
    const parsedPage = Number.parseInt(url.searchParams.get("page") ?? "1", 10);
    const page = Number.isFinite(parsedPage) ? Math.max(1, parsedPage) : 1;
    const { messages, hasNext } = await listMessages(env.DB, box, query, page);
    const notice = url.searchParams.get("sent")
      ? "Message sent."
      : url.searchParams.get("deleted")
        ? "Message deleted."
        : null;

    return htmlResponse(
      inboxPage(env, { box, query, page, messages, hasNext, flash: notice }),
    );
  }

  if (request.method === "GET" && pathname === "/compose") {
    return htmlResponse(
      composePage(env, {
        to: url.searchParams.get("to") ?? "",
        subject: url.searchParams.get("subject") ?? "",
      }),
    );
  }

  if (request.method === "POST" && pathname === "/send") {
    return sendMessage(request, env);
  }

  const deleteMatch = pathname.match(/^\/m\/([A-Za-z0-9-]+)\/delete$/);
  if (request.method === "POST" && deleteMatch) {
    const form = await request.formData();
    await deleteMessage(env.DB, deleteMatch[1]);
    const box = String(form.get("box") ?? "in") === "sent" ? "sent" : "in";
    return redirect(`/?box=${box}&deleted=1`);
  }

  const messageMatch = pathname.match(/^\/m\/([A-Za-z0-9-]+)(\/html)?$/);
  if (request.method === "GET" && messageMatch) {
    const id = messageMatch[1];

    if (messageMatch[2]) {
      return rawHtml(env, id, url);
    }

    const message = await getMessage(env.DB, id);
    if (!message) {
      return htmlResponse(
        errorPage(env, "Not found", "That message is no longer here."),
        404,
      );
    }
    if (message.direction === "in" && !message.read) {
      await markRead(env.DB, id);
    }

    const notice = url.searchParams.get("sent") ? "Message sent." : null;
    return htmlResponse(messagePage(env, { ...message, read: 1 }, notice));
  }

  return htmlResponse(
    errorPage(env, "Not found", "That page does not exist."),
    404,
  );
}

async function sendMessage(request: Request, env: Env): Promise<Response> {
  const form = await request.formData();
  const toRaw = String(form.get("to") ?? "");
  const subject = String(form.get("subject") ?? "")
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, 200);
  const text = String(form.get("text") ?? "").trim();
  const recipients = toRaw
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  let validation: string | null = null;
  if (recipients.length === 0) {
    validation = "Add at least one recipient.";
  } else if (recipients.length > 5) {
    validation = "Send to five recipients at a time or fewer.";
  } else {
    const invalid = recipients.find((address) => !isValidEmail(address));
    if (invalid) validation = `Not a valid email address: ${invalid}`;
  }
  if (!validation && !text) validation = "Write a message first.";
  if (!validation && text.length > 100_000) validation = "The message is too long.";

  if (validation) {
    return htmlResponse(
      composePage(env, { to: toRaw, subject, text, error: validation }),
      400,
    );
  }

  const fromName = env.MAIL_NAME?.trim() || "Saasly Sells";
  let messageId: string;

  try {
    const result = await env.EMAIL.send({
      from: { email: env.MAIL_FROM, name: fromName },
      to: recipients,
      subject: subject || "(no subject)",
      text,
    });
    messageId = result.messageId;
  } catch (error) {
    console.error("Outbound email failed", error);
    return htmlResponse(
      composePage(env, {
        to: toRaw,
        subject,
        text,
        error: `Send failed. ${describeError(error)}`,
      }),
      502,
    );
  }

  const id = crypto.randomUUID();
  try {
    await insertMessage(env.DB, {
      id,
      direction: "out",
      from_addr: env.MAIL_FROM,
      from_name: fromName,
      to_addr: recipients.join(", "),
      subject: subject || "(no subject)",
      text_body: text,
      html_body: null,
      attachments: null,
      message_id: messageId || `<${id}@${env.MAIL_DOMAIN}>`,
      created_at: Date.now(),
      read: 1,
      raw_size: 0,
      truncated: 0,
    });
  } catch (error) {
    console.error("Sent email could not be saved", error);
    return htmlResponse(
      errorPage(
        env,
        "Sent, but not saved",
        "The message was sent, but the copy in Sent failed to save. Check the Worker logs.",
      ),
      500,
    );
  }

  return redirect(`/m/${id}?sent=1`);
}

async function rawHtml(env: Env, id: string, url: URL): Promise<Response> {
  const message = await getMessage(env.DB, id);
  if (!message?.html_body) {
    return new Response("No HTML version for this message.", { status: 404 });
  }

  const images = url.searchParams.get("images") === "1";
  const policy = [
    "sandbox",
    "default-src 'none'",
    `img-src ${images ? "data: https: http:" : "'none'"}`,
    "style-src 'unsafe-inline'",
    "font-src data:",
    "form-action 'none'",
    "base-uri 'none'",
  ].join("; ");

  return new Response(message.html_body, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": policy,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}

function describeError(error: unknown): string {
  if (!(error instanceof Error)) return "Unknown error.";
  const code = (error as { code?: unknown }).code;
  return typeof code === "string" ? `${error.message} (${code})` : error.message;
}
