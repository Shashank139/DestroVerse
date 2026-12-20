# Clipadi Analytics

Clipadi Analytics tracks clips, connected YouTube channels, shared campaigns, performance, and manually entered Clipadi earnings.

## Features

- Responsive dashboard for desktop and iPhone
- Separate Clipadi sign-in and private clip workspace for each user
- Up to four persistent, read-only YouTube channel connections per Clipadi account
- Channel performance based on the signed-in user's connected YouTube channels
- Add clips using a required YouTube URL; supported video statistics are fetched automatically
- Shared campaign catalogue: the Clipadi campaign manager publishes campaigns and users choose one when adding a clip
- Videos below 1,000 views show as Waiting for 1K; at 1,000 they move to In review; manually mark approved clips as Earning till now
- Manual Clipadi earnings, separate from YouTube estimated revenue
- JSON export and clip backup restore

## Supabase setup

1. Open the existing Supabase project and run `schema.sql` in SQL Editor. The latest schema adds the shared campaign table and restricts campaign edits to the configured Clipadi manager email.
2. Deploy `supabase/functions/youtube-oauth`.
3. Set the function secrets `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, and `YT_TOKEN_ENCRYPTION_KEY` in Supabase Edge Function Secrets. Never put the client secret or encryption key in the website or GitHub.
4. Add the function URL as an authorized redirect URI in the Google web OAuth client.
5. The site contains the Supabase project URL and publishable key. Users sign into Clipadi, connect their own YouTube channels, and their clip records sync to their account.

## YouTube data availability

YouTube Data API supplies public video views, likes, comments, title, publish date, and duration. YouTube Analytics can supply average view duration and average viewed percentage after its reporting delay. The official Analytics API does not list Shorts "shown in feed" or "stayed to watch" as report metrics, so the app labels those fields unavailable instead of accepting manual entries.

Clipadi earnings remain manually entered. When a Short reaches 1,000 views, the app prompts the user to enter the amount and choose In review or Earning till now.
