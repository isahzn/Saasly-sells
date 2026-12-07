# Saasly Mail — SHELVED

> **Not the path forward (2026-12-02).** The project uses a cheap hosting plan that bundles a domain and a mailbox instead. This Worker was built and locally tested but never deployed. It is reference only and safe to delete.

A single-user webmail server that runs entirely on Cloudflare Workers.

- **Inbound:** Cloudflare Email Routing accepts mail for your domain, hands it to an Email Worker, the Worker parses the MIME and stores it in D1.
- **Outbound:** the Worker sends through Cloudflare Email Service's native `send_email` binding. No Resend, MailChannels, or third-party mail API.
- **Webmail:** server-rendered inbox, message view, search, compose, reply, and delete, protected by HTTP Basic auth.

## What this is, honestly

Cloudflare Workers cannot listen on SMTP port 25 or speak IMAP. A Worker is not a mail transfer agent. This project uses Cloudflare as the MTA:

```
sender ──SMTP──▶ Cloudflare Email Routing ──▶ Email Worker ──▶ D1
                                                              ▲
you ──HTTPS──▶ Worker webmail ──send_email binding──▶ Cloudflare Email Sending ──SMTP──▶ recipient
```

What you control and own: the application code, the mailbox database, the UI, and the domain. What Cloudflare provides: inbound MX, spam filtering, outbound delivery, SPF/DKIM/DMARC, and TLS.

Consequences:

- **No IMAP or POP3.** You cannot open this mailbox in Apple Mail, Outlook, or Thunderbird. It is webmail.
- **Single user, one mailbox.** No accounts, aliases UI, teams, or per-user permissions.
- **Attachments are listed, not stored.** The Worker records filename, type, and size. Storing files needs R2 and is not implemented.
- **No end-to-end encryption.** Cloudflare stores and can access the mail at rest. D1 storage is encrypted, but this is not Proton Mail.
- **Sending costs money at scale.** On the Workers Free plan you can send only to verified destination addresses. Sending to arbitrary recipients requires Workers Paid ($5/month), which includes 3,000 outbound emails/month.

## Prerequisites

- A domain using **Cloudflare DNS** in your Cloudflare account. Email Routing does not work with external DNS.
- Node.js 20+ and npm.
- A Cloudflare account. No paid plan is required to receive mail or to test sending to your own verified addresses.
- About 20–30 minutes, most of it waiting for DNS.

## Setup

### 1. Install

```bash
cd mail
npm install
```

### 2. Log in to Cloudflare

```bash
npx wrangler login
```

### 3. Create the D1 database

```bash
npx wrangler d1 create saasly-mail
```

Copy the `database_id` it prints into `wrangler.jsonc`, replacing the all-zero placeholder.

### 4. Set your sender and domain

Edit `wrangler.jsonc`:

```jsonc
"vars": {
  "MAIL_DOMAIN": "yourdomain.com",
  "MAIL_FROM": "hello@yourdomain.com",
  "MAIL_NAME": "Saasly Sells"
}
```

`MAIL_FROM` must be an address on a domain you onboard for Email Sending in step 9. The Worker always sends from this address; the compose form cannot change it.

### 5. Create the tables

```bash
npm run db:remote
```

This runs `schema.sql` against the remote D1 database.

### 6. Set the webmail login

Use a long random password. This is the only thing standing between the internet and your mail.

```bash
npx wrangler secret put MAIL_USERNAME
npx wrangler secret put MAIL_PASSWORD
```

### 7. Deploy

```bash
npm run deploy
```

Wrangler prints the `workers.dev` URL. Opening it should show a browser Basic auth prompt, then an empty inbox.

### 8. Turn on inbound mail

In the Cloudflare dashboard:

1. Go to **Compute → Email Service → Email Routing**.
2. Select **Onboard Domain** and choose your domain. Cloudflare adds the root MX, SPF, and DKIM records. If it asks for a destination address, add one you control; the catch-all below sends to the Worker instead of forwarding.
3. Open **Routes** (or **Routing rules**) → **Catch-all address**.
4. Set the action to **Send to a Worker**, choose `saasly-mail`, and enable it.

Do this **before** you move MX records from another provider. While Email Routing is active, mail to an address with no matching rule is rejected permanently — the sender does not retry. The catch-all rule prevents that for every address on the domain.

Verify:

```bash
dig MX yourdomain.com +short
```

You should see `route1.mx.cloudflare.net`, `route2.mx.cloudflare.net`, and `route3.mx.cloudflare.net`.

### 9. Turn on outbound mail

1. Go to **Compute → Email Service → Email Sending**.
2. Select **Onboard Domain** and choose the same domain.
3. Review the records Cloudflare will add on the `cf-bounce` subdomain: MX for bounces, SPF, DKIM, and `_dmarc` if you have no DMARC record yet. Accept them.
4. Wait until the domain shows as verified (usually 5–15 minutes).

Email Sending's records live on `cf-bounce.yourdomain.com`, separate from Email Routing's root MX records. Both can coexist on one domain.

If another service also sends mail for this domain, keep DMARC at `p=none` until that service passes SPF or DKIM alignment; otherwise Cloudflare's default `p=reject` can bounce legitimate mail.

### 10. Test the loop

1. From Gmail or any external account, send a message to `hello@yourdomain.com` (or any address at the domain).
2. Open the Worker URL, log in, and confirm it appears in the inbox.
3. Open it, press **Reply**, and send.
4. Check Sent, and check the external inbox for delivery.
5. In Gmail, open the received message and choose **Show original**. `SPF`, `DKIM`, and `DMARC` should all say `PASS`.

If outbound fails with `E_RECIPIENT_PLAN_RESTRICTED`, you are on the Workers Free plan and the recipient is not a verified destination address. Either add and verify that address under **Email Service → Email Sending → Destination addresses**, or upgrade to Workers Paid.

### 11. Optional: a nicer webmail URL

Add a custom domain to `wrangler.jsonc`:

```jsonc
"routes": [
  { "pattern": "mail.yourdomain.com", "custom_domain": true }
]
```

Redeploy. Cloudflare creates the DNS record and certificate. A `mail.` subdomain does not affect root MX records.

## Local development

```bash
cd mail
cp .dev.vars.example .dev.vars   # then edit the credentials
npm run db:local                 # create tables in the local D1 simulator
npm run dev                      # http://localhost:8787
```

The local D1 database lives under `.wrangler/`, which is ignored by git.

Outbound email is **simulated** by default in local dev: the binding records the message instead of delivering it. To send real test mail while developing, add `"remote": true` to the `send_email` entry in `wrangler.jsonc`; the rest of the Worker stays local.

Inbound mail cannot be delivered to `localhost`. To test receiving, deploy the Worker and route a domain through Email Routing, or send to a deployed staging Worker.

## Configuration

| Name | Kind | Purpose |
| --- | --- | --- |
| `DB` | D1 binding | Mailbox storage |
| `EMAIL` | `send_email` binding | Native outbound sending |
| `MAIL_DOMAIN` | var | Domain used for generated Message-IDs |
| `MAIL_FROM` | var | Fixed sender address for all outbound mail |
| `MAIL_NAME` | var | Display name on outbound mail and in the UI |
| `MAIL_USERNAME` | secret | Webmail Basic auth username |
| `MAIL_PASSWORD` | secret | Webmail Basic auth password |

## Limits

Cloudflare Email Service, at the time of writing:

- Inbound: 25 MiB per message, unlimited on Free and Paid.
- Outbound: 25 MiB total per message, 50 recipients per message, 32 attachments.
- Workers Free: outbound only to verified destination addresses (free, not counted against quotas).
- Workers Paid: 3,000 outbound emails/month included, then $0.35 per 1,000. Check current pricing before relying on it.

This app adds its own limits:

- Stored text and HTML bodies are capped at 400,000 characters each; longer messages are marked truncated.
- Attachment contents are not stored.
- Compose accepts up to five recipients per message and 100,000 characters of text.
- The inbox loads 25 messages per page.

D1's free tier is far beyond a single mailbox's needs, but check current D1 pricing if you plan to keep years of attachments-free mail.

## Security model

- **Basic auth over HTTPS.** Credentials are compared by SHA-256 digest in constant time. Browsers cache them; there is no logout button. To force a new login, change the password and clear site data.
- **Put Cloudflare Access in front if the URL is public.** Access adds SSO/email OTP in front of the Worker; Basic auth remains as a second layer.
- **CSRF:** state-changing POSTs reject requests whose `Origin` or `Sec-Fetch-Site` shows another site.
- **HTML email** is served separately under a strict `Content-Security-Policy: sandbox` header, so scripts cannot run and forms cannot submit. Remote images are blocked by default to stop tracking pixels; the "HTML with images" link opts in.
- **No E2E encryption.** Cloudflare can read stored mail. Do not use this for regulated data without reviewing your obligations.
- **Spam:** Email Routing applies Cloudflare filtering, but there is no per-mailbox spam UI. Do not publish the address widely without Access or a spam strategy.
- **Retention:** nothing is deleted automatically. Add a scheduled Worker or run a manual query if you need a retention policy.
- **Sending reputation** is tied to your Cloudflare account. Do not use this for cold outreach or bulk mail; that is how accounts get suspended.

## Operations

Tail logs:

```bash
npx wrangler tail
```

Back up the mailbox:

```bash
npx wrangler d1 export saasly-mail --remote --output saasly-mail-backup.sql
```

Delete mail older than 90 days (edit the number as needed):

```bash
npx wrangler d1 execute saasly-mail --remote --command \
  "DELETE FROM messages WHERE created_at < (strftime('%s','now') - 90*86400) * 1000"
```

Rotate the password:

```bash
npx wrangler secret put MAIL_PASSWORD
```

Deploy again after code changes:

```bash
npm run deploy
```

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| Page says "not configured yet" | `MAIL_USERNAME`, `MAIL_PASSWORD`, or `MAIL_FROM` missing | Set the secrets and the `MAIL_FROM` var, then redeploy |
| Browser keeps asking for a password | Wrong credentials, or password was rotated | Clear site data, re-enter the new password |
| `E_SENDER_DOMAIN_NOT_AVAILABLE` | Sending domain not onboarded | Onboard the domain under Email Sending |
| `E_SENDER_DOMAIN_NOT_CONFIGURED` | DNS records not active yet | Wait, then re-check the domain settings |
| `E_RECIPIENT_PLAN_RESTRICTED` | Free plan, unverified recipient | Verify the recipient or upgrade to Workers Paid |
| `E_RECIPIENT_NOT_ALLOWED` | Binding restricts recipients | Remove the restriction or allowlist the address |
| `E_DAILY_LIMIT_EXCEEDED` | Daily quota | Wait, or request a higher limit |
| `no such table: messages` | Schema not applied to that environment | Run `npm run db:local` or `npm run db:remote` |
| Mail never arrives | Email Routing not enabled, no catch-all, or no MX | Check `dig MX`, enable Routing, add the catch-all → Worker rule |
| Inbound mail rejected with "address does not exist" | No matching route while MX points at Cloudflare | Add the catch-all rule immediately; the sender will not retry |
| HTML mail looks broken | Images blocked, or CSS depends on scripts | Use "HTML with images"; scripts are blocked by design |
| `database_id` error from Wrangler | Placeholder still in `wrangler.jsonc` | Run `npx wrangler d1 create saasly-mail` and paste the id |

## Verify checklist

- [ ] `npm run typecheck` passes.
- [ ] Unauthenticated request returns `401` and does not expose mail.
- [ ] External mail to an address on the domain appears in the inbox.
- [ ] Reply from the webmail arrives at the external inbox.
- [ ] SPF, DKIM, and DMARC pass in the recipient's headers.
- [ ] A HTML-only email renders with scripts blocked and images off.
- [ ] `wrangler d1 export` produces a non-empty backup.
- [ ] Deleting a message removes it from the inbox.

## Files

| File | Purpose |
| --- | --- |
| `wrangler.jsonc` | Worker name, compatibility date, D1 and email bindings, public vars |
| `schema.sql` | D1 schema |
| `src/index.ts` | Router, Basic auth, send, delete, raw HTML |
| `src/inbound.ts` | MIME parsing and inbound storage |
| `src/db.ts` | D1 queries |
| `src/views.ts` | Server-rendered UI |
| `src/util.ts` | Escaping, dates, auth, response helpers |
| `src/types.ts` | Bindings and row types |
| `.dev.vars.example` | Local credential template |
