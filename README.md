# Clipadi Analytics

Clipadi Analytics tracks clips, connected YouTube channels, shared campaigns, performance, and manually entered Clipadi earnings.

## Features

- Responsive dashboard for desktop and iPhone
- Separate Clipadi sign-in and private clip workspace for each user
- Up to four persistent, read-only YouTube channel connections per Clipadi account
- Channel performance based on the signed-in user's connected YouTube channels
- Add clips using a required YouTube URL; supported video statistics are fetched automatically
- Personalized growth insights from the user's own clip performance, including views gained since refresh, engaged-view rate, retention, audience response, subscriber conversion, and Clipadi review follow-up
- Refresh result and time shown at the top of Overview; manual refresh updates full available analytics and earnings, while basic YouTube video stats refresh automatically every 10 minutes while the signed-in page is open and visible
- Overview shows two independent change lines for every metric: bold change since the last manual refresh, and normal-weight change since the previous automatic refresh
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

## YouTube data availability

YouTube Data API supplies public video views, likes, comments, title, publish date, and duration. YouTube Analytics can supply average view duration and average viewed percentage after its reporting delay. Feed impressions and stayed-to-watch are omitted because the official API does not supply them for this app.

Clipadi earnings remain manually entered. When a Short reaches 1,000 views, the app prompts the user to enter the amount and choose In review or Earning till now.
