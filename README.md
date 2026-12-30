# Yasirmail

Temporary email service with disposable inboxes. Built with Next.js.

## Features

- **Temporary email addresses** — generate and use disposable inboxes
- **Multiple domains** — bring your own domain or use defaults
- **IMAP support** — optional IMAP inbox polling
- **Webhook** — receive emails via webhook
- **Theme system** — 3 themes: Neo Brutal (default), Glassmorphism, Neomorph
- **Starfield background** — twinkling stars + shooting stars (theme-aware)
- **API key support** — GitHub or Google OAuth login → generate API keys → OpenAI-style API
- **Blocklist** — drop mail by sender address, domain or name, or by recipient address
- **Per-domain statistics** — inbox and message counts for each domain in the admin panel
- **English and Indonesian** — follows the browser language, with a manual EN/ID switch
- **Settings export/import** — move settings between Vercel and Cloudflare
- **Automatic cleanup** — hourly removal of expired mail (Cloudflare only)

## Architecture

The system is **separated** into two distinct API layers:

### Internal API (Web UI)
- `/api/inbox`, `/api/download`, `/api/retention` — used by the frontend
- Accessible via session cookie (anonymous for temp mail, no API key required)
- The web UI never holds or exposes API keys

### Public API (Developers)
- `/api/v1/*` — for external developers, see [Endpoints](#endpoints)
- **Requires API key** via `Authorization: Bearer <key>` header (OpenAI-style)
- Rate limiting: implement as needed (recommended)

## API Key System

1. **Login with GitHub or Google** at `/api-access`
2. **Generate API key** — visible exactly once (`vm-xxx...`)
3. **Use API key** — pass in `Authorization: Bearer vm-xxx...` header
4. **Revoke** — delete keys from the API access page

### Example

```bash
curl -H "Authorization: Bearer vm-xxx..." \
  https://yourdomain.com/api/v1/inbox?address=nama@domain.com
```

### Endpoints

| Method | Path | Parameters | Description |
|--------|------|------------|-------------|
| GET | `/api/v1/domains` | – | Available domains |
| GET | `/api/v1/address` | `domain` (optional) | Random address |
| GET | `/api/v1/inbox` | `address` | Messages in an inbox |
| DELETE | `/api/v1/inbox` | `address`, `emailId` | Delete one message |
| GET | `/api/v1/otp` | `address` | Newest message containing an OTP; `otp` is `null` if there is none |
| GET | `/api/v1/download` | `address`, `emailId`, `type` (`email` or `attachment`), `format=eml`, `index` | Download a message or attachment |
| GET | `/api/v1/retention` | – | Retention setting |

## Blocklist

Set in **Admin → Daftar Blokir**, one rule per line. Matching mail is discarded without
being stored, and the sender is not notified.

| List | Rule | Matches |
|------|------|---------|
| Pengirim | `spam@example.com` | That address |
| Pengirim | `example.com` | The domain and its subdomains |
| Pengirim | `Promo` | Sender names containing the text |
| Alamat Penerima | `admin` | `admin@` on every domain |
| Alamat Penerima | `info@example.com` | That address only |

Rules apply to new mail; stored messages are kept until they expire.

## Moving Settings Between Deployments

Use **Admin → Export & Import Pengaturan**: export on the old deployment, then import the
file on the new one. Both deployments must run a version with this feature.

- Included: branding, domains, retention, theme, Telegram, homepage lock, IMAP, OAuth
  credentials and the blocklist. Importing overwrites the current values.
- Not included: messages, API keys, `APP_URL` and environment variables.
- The file contains secrets in plain text. Keep it private and delete it after importing.

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | Node/Vercel | MongoDB connection string, not used on Cloudflare |
| `GITHUB_CLIENT_ID` | No | GitHub OAuth App client ID |
| `GITHUB_CLIENT_SECRET` | No | GitHub OAuth App client secret |
| `GOOGLE_CLIENT_ID` | No | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth client secret |
| `APP_URL` | No | Public base URL (auto-detect if not set) |
| `REQUIRE_API_KEY` | No | Set to `1` to require keys on public API |
| `ADMIN_PASSWORD` | Yes | Password for `/admin` |
| `WEBHOOK_SECRET` | No | Rejects webhook calls without a matching `X-Webhook-Secret` header |
| `STORAGE_DRIVER` | No | `d1` or `mongo` (already set to `d1` on Cloudflare) |

### GitHub OAuth Setup

1. Go to [GitHub OAuth Apps](https://github.com/settings/developers) → New OAuth App
2. **Homepage URL**: `https://yourdomain.com`
3. **Callback URL**: `https://yourdomain.com/api/auth/github/callback`
4. Create the app, copy Client ID and Secret
5. Set `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` in:
   - Environment variables, or
   - Admin panel → API & Integrations (recommended)

### Google OAuth Setup

You need a Google Cloud project. The free tier is enough — this flow only reads the
user's basic profile (`openid email profile`) and costs nothing.

1. Open the [Google Cloud Console](https://console.cloud.google.com/) and create a
   project (or pick an existing one).
2. Configure the consent screen: **Google Auth Platform → Branding** (older consoles:
   *APIs & Services → OAuth consent screen*)
   - **User type**: `External` (use `Internal` only if you are on Google Workspace and
     want to restrict login to your own organisation)
   - **App name**, **User support email**, **Developer contact email** — required
   - **Scopes**: add `.../auth/userinfo.email` and `.../auth/userinfo.profile`.
     These two are enough; do not add sensitive scopes.
   - **Publish the app**: go to **Google Auth Platform → Audience** and click
     **Publish app** so the publishing status becomes *In production*.
     **You do NOT need to add test users.** `openid`, `email` and `profile` are all
     *non-sensitive* scopes, so Google requires no verification review and the app
     publishes immediately. While the status is *Testing*, only accounts listed under
     *Test users* can sign in (hard cap of 100) — fine for your own testing, but it
     blocks real users.
   - Optional: *brand verification* is only needed to show your app's name and logo on
     the consent screen instead of the project's domain. Purely cosmetic — login works
     without it.
3. Create the client: **APIs & Services → Credentials → Create Credentials → OAuth client ID**
   - **Application type**: `Web application`
   - **Authorized JavaScript origins**:
     ```
     https://yourdomain.com
     http://localhost:3000
     ```
   - **Authorized redirect URIs**:
     ```
     https://yourdomain.com/api/auth/google/callback
     http://localhost:3000/api/auth/google/callback
     ```
   - Click **Create**, then copy the **Client ID** and **Client secret**.
4. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in:
   - Environment variables, or
   - Admin panel → API & Integrations (recommended)

Both providers can be enabled at the same time — `/api-access` shows a button for each.

#### Notes & troubleshooting

- **The redirect URI must match exactly**, character for character, including the path
  and the trailing `/api/auth/google/callback`. A mismatch gives
  `redirect_uri_mismatch` on the Google screen.
- **`http://` is only allowed for `localhost`.** Any other host must be `https://`.
- If you serve the app on a different domain than `APP_URL`, set `APP_URL` (or the
  admin panel's *APP URL* field) so the callback is built against the right host;
  otherwise it is auto-detected from the request.
- Google's `sub` claim is used as the account identifier, namespaced as
  `google:<sub>`. It is stable even if the user later changes their Gmail address,
  which is why the email is never used as a primary key.
- Unverified Google emails are rejected, and a `prompt=select_account` is sent so the
  user always gets to pick which account to use.

## Deployment

### Node (MongoDB)

```bash
cp .env.example .env
# Edit .env with your MongoDB URI
npm install
npm run build
npm start
```

### Cloudflare (D1)

The app runs on Cloudflare Workers through OpenNext. The D1 database is created on the
first deploy and its tables are created on first use.

**GitHub Actions**

1. Create a Cloudflare API token with **Workers Scripts: Edit** and **D1: Edit**.
2. Add the repository secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` and
   `ADMIN_PASSWORD`.
3. Run **Actions → Deploy App to Cloudflare**.

**Local**

```bash
npm ci
npx wrangler login
npm run cf:deploy
npx wrangler secret put ADMIN_PASSWORD
```

An hourly cron trigger permanently deletes messages older than the retention set in the
admin panel (24 hours by default), along with expired sessions.

IMAP polling is not available on Cloudflare. Incoming mail uses the email worker in
`worker/`, with `WEBHOOK_URL` set to `https://<app-domain>/api/webhook`.

Set `WEBHOOK_SECRET` to the same random value on the app and the email worker to reject
webhook calls without a matching `X-Webhook-Secret` header. When it is unset on the app,
the webhook accepts any request. Deploy the email worker before the app.

## Tech Stack

- Next.js 16 (App Router)
- MongoDB / Cloudflare D1 (storage)
- tailwindcss
- framer-motion
- sonner (toasts)
- lucide-react (icons)
