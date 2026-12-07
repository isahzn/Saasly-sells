import type {
  AttachmentInfo,
  Box,
  Env,
  MessageRow,
  MessageSummary,
} from "./types";
import {
  escapeHtml,
  formatBytes,
  formatDate,
  formatFullDate,
  previewOf,
} from "./util";

const CSS = `
:root{color-scheme:dark;--bg:#050505;--panel:#0e0e0e;--panel-2:#151515;--line:#242424;--line-2:#353535;--text:#f5f5f2;--muted:#9b9b94;--green:#5ff90b;--danger:#ff6b6b}
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{background:var(--bg);color:var(--text);font:15px/1.55 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit}
.wrap{width:100%;max-width:1020px;margin:0 auto;padding:0 20px}
header.top{border-bottom:1px solid var(--line);background:#070707;position:sticky;top:0;z-index:10}
.top-inner{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:64px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;font-weight:650;letter-spacing:-.02em}
.brand .mark{width:10px;height:10px;background:var(--green);border-radius:2px;box-shadow:0 0 18px rgba(95,249,11,.45)}
.brand small{font:11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);padding-left:2px}
nav{display:flex;align-items:center;gap:6px}
nav a{text-decoration:none;color:var(--muted);font-size:14px;padding:8px 12px;border-radius:8px}
nav a:hover{color:var(--text);background:var(--panel-2)}
nav a.active{color:var(--text);background:var(--panel-2)}
nav a.cta{background:var(--text);color:#000;font-weight:600;margin-left:6px}
nav a.cta:hover{background:var(--green);color:#000}
main{padding:28px 0 56px;min-height:calc(100vh - 130px)}
h1{font-size:clamp(22px,3vw,30px);letter-spacing:-.03em;line-height:1.15;margin:0 0 4px}
.sub{color:var(--muted);font-size:14px;margin:0}
.toolbar{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:22px 0 14px;flex-wrap:wrap}
.tabs{display:flex;gap:4px;background:var(--panel);border:1px solid var(--line);padding:4px;border-radius:10px}
.tabs a{padding:7px 14px;border-radius:7px;text-decoration:none;font-size:14px;color:var(--muted)}
.tabs a.active{background:var(--panel-2);color:var(--text)}
form.search{display:flex;gap:8px;flex:1;min-width:220px;max-width:360px}
input,textarea{width:100%;background:var(--panel);border:1px solid var(--line);border-radius:9px;color:var(--text);padding:10px 12px;font:inherit;outline:none}
input:focus,textarea:focus{border-color:#4a4a4a;box-shadow:0 0 0 3px rgba(95,249,11,.12)}
button{font:inherit;cursor:pointer}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--line);background:var(--panel-2);color:var(--text);border-radius:9px;padding:9px 14px;font-size:14px;text-decoration:none;font-weight:550}
.btn:hover{border-color:#3f3f3f}
.btn.primary{background:var(--green);border-color:var(--green);color:#000;font-weight:650}
.btn.primary:hover{filter:brightness(1.05)}
.btn.danger{color:var(--danger)}
.btn.small{padding:6px 10px;font-size:13px}
.list{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--panel)}
.row{display:block;text-decoration:none;border-bottom:1px solid var(--line);padding:14px 16px;transition:background .12s ease}
.row:last-child{border-bottom:0}
.row:hover{background:var(--panel-2)}
.row-main{display:grid;grid-template-columns:10px 190px minmax(0,1fr) 74px;gap:12px;align-items:baseline}
.dot{width:7px;height:7px;border-radius:50%;background:transparent;align-self:center}
.row.unread .dot{background:var(--green);box-shadow:0 0 10px rgba(95,249,11,.5)}
.who{font-weight:600;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.row.unread .who{color:#fff}
.subject-line{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.subject-line .snip{color:var(--muted);font-weight:400}
time{font:12px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--muted);text-align:right;white-space:nowrap}
.empty{padding:56px 20px;text-align:center;color:var(--muted);border:1px dashed var(--line-2);border-radius:12px}
.empty strong{display:block;color:var(--text);margin-bottom:6px}
.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
.flash{border:1px solid rgba(95,249,11,.35);background:rgba(95,249,11,.08);color:#d8ffd0;border-radius:10px;padding:10px 14px;font-size:14px;margin-bottom:16px}
.flash.error{border-color:rgba(255,107,107,.4);background:rgba(255,107,107,.08);color:#ffd5d5}
.msg{border:1px solid var(--line);border-radius:14px;background:var(--panel);overflow:hidden}
.msg-head{padding:22px 24px 18px;border-bottom:1px solid var(--line)}
.msg-head h1{font-size:clamp(20px,2.6vw,27px);margin-bottom:14px;word-break:break-word}
.meta{display:flex;flex-wrap:wrap;gap:6px 18px;color:var(--muted);font-size:13px}
.meta b{color:var(--text);font-weight:550}
.msg-actions{display:flex;flex-wrap:wrap;gap:8px;padding:14px 24px;border-bottom:1px solid var(--line);align-items:center}
.msg-actions form{margin:0}
.msg-body{padding:24px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;line-height:1.65}
.msg-body.empty-body{color:var(--muted);font-style:italic}
.attachments{margin:0;padding:14px 24px;border-top:1px solid var(--line);list-style:none;display:flex;flex-wrap:wrap;gap:8px}
.attachments li{font-size:12px;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:4px 10px}
.card{border:1px solid var(--line);background:var(--panel);border-radius:14px;padding:22px}
.compose{display:grid;gap:16px}
.field{display:grid;gap:7px}
.field label{font:11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.field .hint{font-size:12px;color:var(--muted)}
.form-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:16px}
textarea.textarea{min-height:260px;resize:vertical;font-family:inherit}
.back{display:inline-flex;align-items:center;gap:6px;text-decoration:none;color:var(--muted);font-size:13px;margin-bottom:14px}
.back:hover{color:var(--text)}
footer{border-top:1px solid var(--line);padding:20px 0 28px;color:#6f6f69;font-size:12px}
.footer-inner{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
pre.setup{background:#0a0a0a;border:1px solid var(--line);border-radius:10px;padding:14px;overflow:auto;font:12px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;color:#cfcfc8}
.setup-wrap{max-width:760px}
.setup-wrap p{color:var(--muted)}
.setup-wrap code{color:var(--text)}
@media (max-width:720px){
  .row-main{grid-template-columns:10px minmax(0,1fr) 60px}
  .who{grid-column:2}
  .subject-line{grid-column:2;grid-row:2}
  .row .snip{display:none}
  time{grid-column:3;grid-row:1}
  .msg-body,.msg-head,.msg-actions{padding-left:18px;padding-right:18px}
  nav a{padding:8px 9px}
  .brand small{display:none}
}
`;

type Active = "inbox" | "sent" | "compose";

export function layout(
  env: Env,
  title: string,
  body: string,
  active?: Active,
): string {
  const name = escapeHtml(env.MAIL_NAME || "Saasly Sells");
  const from = env.MAIL_FROM ? escapeHtml(env.MAIL_FROM) : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${escapeHtml(title)} · ${name} Mail</title>
<style>${CSS}</style>
</head>
<body>
<header class="top">
  <div class="wrap top-inner">
    <a class="brand" href="/"><span class="mark"></span>${name}<small>mail</small></a>
    <nav>
      <a href="/" class="${active === "inbox" ? "active" : ""}">Inbox</a>
      <a href="/?box=sent" class="${active === "sent" ? "active" : ""}">Sent</a>
      <a href="/compose" class="cta">Compose</a>
    </nav>
  </div>
</header>
<main><div class="wrap">${body}</div></main>
<footer><div class="wrap footer-inner">
  <span>${from ? `Sending from ${from}` : "Single-user mailbox"}</span>
  <span>Cloudflare Workers · D1</span>
</div></footer>
</body>
</html>`;
}

function flash(text: string | null | undefined, tone: "ok" | "error" = "ok"): string {
  if (!text) return "";
  return `<div class="flash ${tone === "error" ? "error" : ""}">${escapeHtml(text)}</div>`;
}

export function inboxPage(
  env: Env,
  opts: {
    box: Box;
    query: string;
    page: number;
    messages: MessageSummary[];
    hasNext: boolean;
    flash?: string | null;
  },
): string {
  const isSent = opts.box === "out";
  const heading = isSent ? "Sent" : "Inbox";

  const pageHref = (target: number): string => {
    const params = new URLSearchParams();
    if (isSent) params.set("box", "sent");
    if (opts.query) params.set("q", opts.query);
    if (target > 1) params.set("page", String(target));
    const search = params.toString();
    return search ? `/?${search}` : "/";
  };

  const rows = opts.messages
    .map((message) => {
      const unread = !isSent && !message.read;
      const who = isSent
        ? message.to_addr
        : message.from_name || message.from_addr;
      const preview = previewOf(message.preview, null);

      return `<a class="row ${unread ? "unread" : ""}" href="/m/${message.id}">
        <span class="row-main">
          <span class="dot" aria-hidden="true"></span>
          <span class="who" title="${escapeHtml(isSent ? message.to_addr : message.from_addr)}">${escapeHtml(who)}</span>
          <span class="subject-line">${escapeHtml(message.subject || "(no subject)")}${preview ? `<span class="snip"> — ${escapeHtml(preview)}</span>` : ""}</span>
          <time datetime="${new Date(message.created_at).toISOString()}">${formatDate(message.created_at)}</time>
        </span>
      </a>`;
    })
    .join("");

  const empty = opts.query
    ? `<div class="empty"><strong>No matches</strong>Try a different search.</div>`
    : isSent
      ? `<div class="empty"><strong>Nothing sent yet</strong>Use Compose to send the first message.</div>`
      : `<div class="empty"><strong>No mail yet</strong>Send a message from any address on your domain. Cloudflare Email Routing will deliver it here.</div>`;

  const pagination =
    opts.page > 1 || opts.hasNext
      ? `<div class="toolbar" style="justify-content:flex-end;margin-top:14px">
          ${opts.page > 1 ? `<a class="btn small" href="${pageHref(opts.page - 1)}">Previous</a>` : ""}
          ${opts.hasNext ? `<a class="btn small" href="${pageHref(opts.page + 1)}">Next</a>` : ""}
        </div>`
      : "";

  const body = `
    <div class="toolbar">
      <div>
        <h1>${heading}</h1>
        <p class="sub">${opts.query ? `Results for “${escapeHtml(opts.query)}”` : isSent ? "Messages sent from this mailbox" : "Mail delivered from your domain"}</p>
      </div>
      <form class="search" method="get" action="/">
        ${isSent ? `<input type="hidden" name="box" value="sent">` : ""}
        <input type="search" name="q" value="${escapeHtml(opts.query)}" placeholder="Search ${isSent ? "sent" : "inbox"}" aria-label="Search ${isSent ? "sent" : "inbox"}">
        <button class="btn" type="submit">Search</button>
      </form>
    </div>
    ${flash(opts.flash)}
    ${rows ? `<div class="list">${rows}</div>` : empty}
    ${pagination}
  `;

  return layout(env, heading, body, isSent ? "sent" : "inbox");
}

export function messagePage(
  env: Env,
  message: MessageRow,
  notice?: string | null,
): string {
  const subject = message.subject || "(no subject)";
  const isInbound = message.direction === "in";
  const replyTarget = isInbound ? message.from_addr : message.to_addr;
  const replySubject = /^re:/i.test(subject) ? subject : `Re: ${subject}`;
  const attachments = attachmentList(message.attachments);
  const hasText = Boolean(message.text_body?.trim());

  const from = message.from_name
    ? `<b>${escapeHtml(message.from_name)}</b> <span class="mono">&lt;${escapeHtml(message.from_addr)}&gt;</span>`
    : `<b class="mono">${escapeHtml(message.from_addr)}</b>`;

  const htmlLinks = message.html_body
    ? `<a class="btn small" href="/m/${message.id}/html" target="_blank" rel="noopener">HTML version</a>
       <a class="btn small" href="/m/${message.id}/html?images=1" target="_blank" rel="noopener">HTML with images</a>`
    : "";

  const attachmentMarkup =
    attachments.length > 0
      ? `<ul class="attachments">${attachments
          .map(
            (attachment) =>
              `<li>${escapeHtml(attachment.filename)} · ${formatBytes(attachment.size)}</li>`,
          )
          .join("")}</ul>
         <p class="sub" style="padding:0 24px 18px">Attachment contents are not stored.</p>`
      : "";

  const body = `
    <a class="back" href="/">← Back to inbox</a>
    ${flash(notice)}
    <article class="msg">
      <div class="msg-head">
        <h1>${escapeHtml(subject)}</h1>
        <div class="meta">
          <span>${from}</span>
          <span><b>To</b> <span class="mono">${escapeHtml(message.to_addr)}</span></span>
          <span>${formatFullDate(message.created_at)}</span>
          ${message.truncated ? `<span>Truncated</span>` : ""}
        </div>
      </div>
      <div class="msg-actions">
        <a class="btn small" href="/compose?to=${encodeURIComponent(replyTarget)}&subject=${encodeURIComponent(replySubject)}">Reply</a>
        ${htmlLinks}
        <form method="post" action="/m/${message.id}/delete" onsubmit="return confirm('Delete this message?')">
          <input type="hidden" name="box" value="${isInbound ? "in" : "sent"}">
          <button class="btn small danger" type="submit">Delete</button>
        </form>
      </div>
      <div class="msg-body ${hasText ? "" : "empty-body"}">${
        hasText
          ? escapeHtml(message.text_body)
          : "No plain-text version. Open the HTML version above."
      }</div>
      ${attachmentMarkup}
    </article>
  `;

  return layout(env, subject, body);
}

export function composePage(
  env: Env,
  opts: {
    to?: string;
    subject?: string;
    text?: string;
    error?: string | null;
  } = {},
): string {
  const body = `
    <a class="back" href="/">← Back to inbox</a>
    <h1>Compose</h1>
    <p class="sub" style="margin-bottom:20px">Sent through Cloudflare Email Service.</p>
    ${flash(opts.error, "error")}
    <form class="card compose" method="post" action="/send">
      <div class="field">
        <label for="to">To</label>
        <input id="to" name="to" type="text" inputmode="email" autocomplete="off" required
               value="${escapeHtml(opts.to ?? "")}" placeholder="client@example.com">
        <span class="hint">Up to five addresses, separated by commas.</span>
      </div>
      <div class="field">
        <label for="subject">Subject</label>
        <input id="subject" name="subject" type="text" maxlength="200"
               value="${escapeHtml(opts.subject ?? "")}" placeholder="Follow-up from our call">
      </div>
      <div class="field">
        <label for="text">Message</label>
        <textarea id="text" class="textarea" name="text" maxlength="100000" required
                  placeholder="Write in plain text.">${escapeHtml(opts.text ?? "")}</textarea>
      </div>
      <div class="form-foot">
        <span class="hint">From ${escapeHtml(env.MAIL_FROM)}</span>
        <button class="btn primary" type="submit">Send</button>
      </div>
    </form>
  `;

  return layout(env, "Compose", body, "compose");
}

export function setupPage(env: Env): string {
  const name = escapeHtml(env.MAIL_NAME || "Saasly Sells");
  const body = `
    <div class="card setup-wrap">
      <h1>${name} Mail is not configured yet</h1>
      <p class="sub" style="margin:8px 0 18px">The Worker is running, but credentials or a sender address are missing. Set them before opening the mailbox.</p>
      <pre class="setup">cd mail
npx wrangler secret put MAIL_USERNAME
npx wrangler secret put MAIL_PASSWORD</pre>
      <p>Then set <code>MAIL_DOMAIN</code>, <code>MAIL_FROM</code>, and <code>MAIL_NAME</code> in <code>wrangler.jsonc</code> and redeploy.</p>
      <p>Full instructions: <code>mail/README.md</code>.</p>
    </div>
  `;
  return layout(env, "Setup required", body);
}

export function errorPage(env: Env, title: string, message: string): string {
  const body = `<div class="empty"><strong>${escapeHtml(title)}</strong>${escapeHtml(message)}<p><a class="btn small" href="/" style="margin-top:14px">Back to inbox</a></p></div>`;
  return layout(env, title, body);
}

function attachmentList(value: string | null): AttachmentInfo[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return (parsed as AttachmentInfo[])
      .filter((item) => item && typeof item.filename === "string")
      .slice(0, 20);
  } catch {
    return [];
  }
}
