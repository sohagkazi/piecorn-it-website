# Lead storage and notification setup

Approved recipient: **piecornitsolutions@gmail.com**. Public contact: **01322-088080**, WhatsApp URL `https://wa.me/8801322088080`.

## What works without an email provider

The short inquiry is stored with service, selected package, server-verified monthly price, consent timestamp, preferred contact and a submission key. Stage, business name, email, budget and timeline are optional. A duplicate submission key returns the existing reference rather than storing another lead.

The lead and notification job are stored together in a D1 batch. Email failure never changes a successfully saved inquiry into a failure. Without a sender configuration, the notification job waits in `waiting_configuration`.

## Required server configuration

- `BUSINESS_EMAIL=piecornitsolutions@gmail.com` (recipient; also the approved fallback in business.js).
- `RESEND_API_KEY` — server secret for the sending service.
- `FROM_EMAIL` — a sender accepted by that service, normally on a verified domain. A Gmail inbox used as the recipient is not automatically a verified sender.
- Optional `OPS_TOKEN` — a separately configured random secret of at least 32 characters for owner operations. It is not included in browser code. Owner endpoints return 404 until it is configured.

Do not paste API keys into chat, source or .openai/hosting.json. Set them through the Sites environment-secret settings. No sender API key or FROM_EMAIL was supplied, so **live email sending is not enabled yet**. No real notification was sent during automated testing.

## Delivery and retries

Jobs are claimed with a 60-second lease. Transient HTTP 429/5xx or network failures are retried with backoff, up to five attempts. Requests use a stable provider idempotency key. A job older than the safe automatic retry window is flagged `review_required` so its provider status can be inspected before another send.

Queue processing runs after each successful new inquiry and through the protected owner retry endpoint. **There is no timer or background scheduler configured.** A quiet site requires an owner-triggered retry; do not promise clock-based automatic delivery. Provider acceptance is recorded as `accepted`; it is not proof that the message reached the inbox. Delivery webhooks are not configured.

Email payloads contain the inquiry information needed by the business. Public success messages only confirm that an inquiry was saved. Retention cleanup removes both old inquiry and related queue records after 365 days when successful submissions trigger cleanup.

## Owner operations (optional, protected)

Use `PIECORN_SITE_URL` and `PIECORN_OPS_TOKEN` as local environment variables. Run:

```powershell
node scripts/owner-leads.mjs list
node scripts/owner-leads.mjs retry
```

The script does not print the token. Keep downloaded lead data private. A private Site can also require the platform's normal service access; `PIECORN_SITES_TOKEN` may be needed for those requests. Set it locally and do not put it in source.

API routes:

- `GET /api/owner/inquiries` returns the latest 100 records and notification status after authorization.
- `POST /api/owner/notifications/retry` processes up to five eligible jobs after authorization.

Documentation used for the integration: [Resend send email](https://resend.com/docs/api-reference/emails/send-email) and [idempotency keys](https://resend.com/docs/dashboard/emails/idempotency-keys).
