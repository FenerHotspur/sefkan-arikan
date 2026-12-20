# Daily Notification Setup — SEFKAN DAILY RADAR

## Current Status

- **Daily report generation**: Implemented via `scripts/generate_daily_radar.py` and wired into `.github/workflows/verify-and-cleanup.yml`.
- **Outputs generated each run**:
  - `data/radar_latest.json` (powers `/radar/index.html`)
  - `data/radar_latest.md` (notification-ready plain summary)
  - `data/radar_archive.json` (rolling 30-day archive)
- **External delivery status**: **Not yet connected.** No email, Telegram, Discord, or WhatsApp credentials exist in this public repository. Zero tokens or private contact details are stored anywhere in git.

## Simplest Free Way to Enable Daily Notifications

Never commit API keys or webhook URLs to files. Use **GitHub Repository Secrets** (`Settings → Secrets and variables → Actions → New repository secret`).

### Option 1 — Telegram Bot (Free, Instant)
1. Create a bot with `@BotFather` in Telegram and copy the token.
2. Send your bot a message and find your `chat_id` via `https://api.telegram.org/bot<TOKEN>/getUpdates`.
3. Add two repository secrets: `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`.
4. Add a final step to `.github/workflows/verify-and-cleanup.yml`:

```yaml
- name: Send Telegram Daily Radar
  if: env.TELEGRAM_BOT_TOKEN != '' && env.TELEGRAM_CHAT_ID != ''
  env:
    TELEGRAM_BOT_TOKEN: ${{ secrets.TELEGRAM_BOT_TOKEN }}
    TELEGRAM_CHAT_ID: ${{ secrets.TELEGRAM_CHAT_ID }}
  run: |
    TEXT="$(cat data/radar_latest.md)"
    curl -sS -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" \
      -d "chat_id=${TELEGRAM_CHAT_ID}" \
      --data-urlencode "text=${TEXT}"
```

### Option 2 — Discord Webhook (Free, No Bot Needed)
1. Create a private Discord server channel → **Integrations → Webhooks → Copy URL**.
2. Add it as repository secret `DISCORD_WEBHOOK_URL`.
3. POST the contents of `data/radar_latest.md` using `curl` from the daily workflow.

### Option 3 — Email Digest
Use a free-tier SMTP relay or Gmail App Password stored solely in GitHub Actions Secrets (`SMTP_USER`, `SMTP_PASS`, `NOTIFY_EMAIL`). Never enable email sending until secrets are explicitly configured.
