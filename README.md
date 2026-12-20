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
- YouTube access is read-only. Google consent is requested in the browser; the access token is kept only in memory and is not saved to Supabase or local storage. You must reconnect after a page refresh or on another device.
- Add the OAuth client ID in Settings & backup, label and connect each YouTube channel slot, then select the matching slot on each clip and choose Refresh video stats. Only clips with a saved YouTube URL and selected slot can be matched. Stats update the clip record and then follow the existing Supabase cloud sync.
- YouTube Analytics estimates can be delayed and are not guaranteed to match finalized YouTube Studio payments.
- Clipadi earnings are entered as the actual amount per clip after it reaches 1,000 views. Clips below 1,000 views count as ₹0. YouTube estimated revenue stays separate.
- Cloud sync becomes active only after you configure Supabase and sign in.
- For production deployment, host the files on a static HTTPS host (for example, Cloudflare Pages, Netlify, or Vercel). Do not share your Supabase credentials.
