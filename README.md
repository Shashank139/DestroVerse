# Clipadi Analytics

Clipadi Analytics tracks clips, connected YouTube channels, shared campaigns, performance, and manually entered Clipadi earnings.

## Features

- Responsive dashboard for desktop and iPhone
- Separate Clipadi sign-in and private clip workspace for each user
- Up to four persistent, read-only YouTube channel connections per Clipadi account
- Channel performance based on the signed-in user's connected YouTube channels
- Add clips using a required YouTube URL; supported video statistics are fetched automatically
- Personalized growth insights from the user's own clip performance, including views gained since refresh, engaged-view rate, retention, audience response, subscriber conversion, and Clipadi review follow-up
- Refresh result and time shown at the top of Overview; manual refresh updates full available analytics and earnings, while basic YouTube video stats refresh automatically every 10 minutes on the server, even when the page is closed
- Overview metrics, channel cards, and recent clip rows show two separate change lines: bold change since the last manual refresh and normal-weight change since the previous automatic refresh. A manual refresh resets only the bold comparison; the automatic value stays until the next scheduled refresh. An em dash marks a comparison that has not run yet
- Separate Insights page with same-age snapshots, recent view pace, slowdown and 1K estimates, duration/campaign/channel/weekday/topic comparisons, and manual Clipadi earnings yield. History starts with the first refresh after this update, so time-based comparisons need enough later refreshes.
- Optional topic or series labels; per-clip daily refresh history is saved with the private cloud workspace and included in JSON backups
- Shared campaign catalogue: the Clipadi campaign manager publishes campaigns and users choose one when adding a clip
- Videos below 1,000 views show as Waiting for 1K; at 1,000 they move to In review; manually mark approved clips as Earning till now
- Manual Clipadi earnings, separate from YouTube estimated revenue
- Shared all-user video leaderboard ranked by views, with gold, silver, and bronze medals for the top three
- Leaderboard shares clip title, channel label, video link, publish date, views, and manually entered Clipadi earnings; account emails remain private
- JSON export and clip backup restore

## Supabase setup

1. Open the existing Supabase project and run `schema.sql` in SQL Editor. The latest schema adds the shared campaign and leaderboard tables. Campaign edits are restricted to the configured Clipadi manager email; users can only publish and edit their own leaderboard clip rows.
2. Deploy `supabase/functions/youtube-oauth`.
3. Set the function secrets `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, and `YT_TOKEN_ENCRYPTION_KEY` in Supabase Edge Function Secrets. Never put the client secret or encryption key in the website or GitHub.
4. Add the function URL as an authorized redirect URI in the Google web OAuth client.
5. The site contains the Supabase project URL and publishable key. Users sign into Clipadi, connect their own YouTube channels, and their clip records sync to their account.


## Background refresh while the page is closed

The browser cannot refresh YouTube after it closes. A Supabase Edge Function and Supabase Cron job now handle basic YouTube views, likes, comments, and duration every 10 minutes. Full YouTube Analytics and estimated revenue remain on the manual refresh button.

1. In Supabase Dashboard > Database > Extensions, enable `pg_cron`, `pg_net`, and `pgcrypto`.
2. In Supabase Dashboard > Edge Functions, click `Deploy a new function` > `Via Editor`, name it `youtube-refresh`, and upload `youtube-refresh-function.zip` (or paste `supabase/functions/youtube-refresh/index.ts`). Turn off JWT verification for this function and deploy it.
3. In SQL Editor, run `background_refresh_secret.sql` once. Copy its returned value into Edge Functions > Secrets as `YT_REFRESH_CRON_SECRET`. Keep that value private and do not rerun the secret creation query.
4. Run `background_refresh.sql` to schedule the signed refresh call every ten minutes.
5. Check `cron.job_run_details` in Supabase or the `youtube-refresh` Function Logs to confirm successful runs.

The job refreshes all signed-in users who have saved linked videos and working YouTube channel connections. If Google access expires, reconnect that channel from Clipadi.

## YouTube data availability

YouTube Data API supplies public video views, likes, comments, title, publish date, and duration. YouTube Analytics can supply average view duration and average viewed percentage after its reporting delay. Feed impressions and stayed-to-watch are omitted because the official API does not supply them for this app.

Clipadi earnings remain manually entered. When a Short reaches 1,000 views, the app prompts the user to enter the amount and choose In review or Earning till now.
