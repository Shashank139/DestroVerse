# Clipadi Manager v1.0

A responsive browser-based tracker for four Clipadi publishing channels:
- DestroVerse — Gaming
- SS Music — Music
- DestroSports — Sports
- Podcast — Podcasts

## Included
- Dashboard totals and 1K conversion rate
- Clip records with YouTube Studio metrics
- Campaign records and deadlines
- Channel-level performance summaries
- Eligible views, manually entered Clipadi earnings for clips at 1,000+ views, and separate YouTube estimated revenue
- JSON backup and restore
- Optional Supabase email/password authentication and cloud sync
- Optional YouTube read-only import for up to four YouTube channels, video statistics, Shorts analytics, and estimated revenue

## Run locally
Open `index.html` in a modern browser. For a local web server, run:
`python -m http.server 8000`
Then visit `http://localhost:8000`.

## Enable cloud sync
1. Create a Supabase project.
2. Open SQL Editor and run `schema.sql`.
3. In Project Settings > API, copy the Project URL and anon/public key.
4. Open Clipadi Manager > Settings & backup.
5. Paste the URL and anon/public key and choose Connect cloud.
6. Create an account or sign in.
7. Sign in with the same account on your iPhone and PC.

The anon/public key is intended for browser use; never put a Supabase service-role key in this app.
Row-level security in `schema.sql` restricts each signed-in user to their own workspace.

## Important limitations
- Clipadi campaign status, Clipadi eligible views and campaign rates remain user-entered. YouTube estimated revenue is separate and may be unavailable for some channels or dates.
- YouTube import supports four separately connected YouTube channel slots. The app's existing Clipadi label and a clip's YouTube channel account are independent fields.
- YouTube import requires one Google OAuth web client ID, YouTube Data API v3 and YouTube Analytics API enabled in its Google Cloud project, and the deployed site origin added as an authorized JavaScript origin.
- The current Google OAuth app is in Testing mode. Only Google accounts listed as test users in Google Auth Platform > Audience can authorize Clipadi Analytics. Add each Google account that owns one of the four YouTube channels.
- YouTube access is read-only. The renewable Google permission is encrypted and stored in a private Supabase table. A Supabase Edge Function uses it to request short-lived access tokens when stats are refreshed; the browser never receives or stores the refresh token.
- Add the OAuth client ID in Settings & backup, label and connect each YouTube channel slot, then select the matching slot on each clip and choose Refresh video stats. Only clips with a saved YouTube URL and selected slot can be matched. Stats update the clip record and then follow the existing Supabase cloud sync.
- YouTube Analytics estimates can be delayed and are not guaranteed to match finalized YouTube Studio payments.
- Clipadi earnings are entered as the actual amount per clip after it reaches 1,000 views. Clips below 1,000 views count as ₹0. YouTube estimated revenue stays separate.
- Cloud sync becomes active only after you configure Supabase and sign in.
- For production deployment, host the files on a static HTTPS host (for example, Cloudflare Pages, Netlify, or Vercel). Do not share your Supabase credentials.

## Keep YouTube channels connected
Persistent connections require the Supabase Edge Function in `supabase/functions/youtube-oauth`.

1. Run the updated `schema.sql` in Supabase SQL Editor.
2. Install and sign in to the Supabase CLI for this project, then deploy the `youtube-oauth` function.
3. In Supabase Edge Function secrets, set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, and `YT_TOKEN_ENCRYPTION_KEY`. Use a fresh base64-encoded 32-byte encryption key. Never place the client secret or encryption key in the website or GitHub repository.
4. Set `GOOGLE_REDIRECT_URI` to `https://<your-project-ref>.supabase.co/functions/v1/youtube-oauth`. Add that exact URL under Google Cloud > Google Auth Platform > Clients > your Web client > Authorized redirect URIs. Keep `https://destroverse.in` under Authorized JavaScript origins.
5. In Google Auth Platform > Audience, move the OAuth app from Testing to In production. Google’s Testing mode expires test-user authorizations after seven days. Production can require Google verification for YouTube Analytics scopes.
6. Deploy the updated `index.html` and `app.js` to the site. Sign in to Clipadi Cloud sync and connect each of the four YouTube slots once. The saved connections can then be used on PC and iPhone under the same Clipadi account.

Google can still require reconnection if an account owner revokes access, changes account security, or Google invalidates a refresh token.
