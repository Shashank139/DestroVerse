import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const url = Deno.env.get("SUPABASE_URL")!;
const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const clientId = Deno.env.get("GOOGLE_CLIENT_ID")!;
const clientSecret = Deno.env.get("GOOGLE_CLIENT_SECRET")!;
const redirectUri = Deno.env.get("GOOGLE_REDIRECT_URI")!;
const encryptionKey = Deno.env.get("YT_TOKEN_ENCRYPTION_KEY")!;
const scopes = [
  "https://www.googleapis.com/auth/youtube.readonly",
  "https://www.googleapis.com/auth/yt-analytics.readonly",
  "https://www.googleapis.com/auth/yt-analytics-monetary.readonly",
].join(" ");
const admin = createClient(url, serviceKey, { auth: { persistSession: false } });

function response(body: unknown, status = 200, headers: HeadersInit = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", ...headers } });
}
function htmlRedirect(destination: string) {
  return new Response(null, { status: 302, headers: { Location: destination, "Cache-Control": "no-store" } });
}
function bytesToB64(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes));
}
function b64ToBytes(value: string) {
  return Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
}
async function cryptoKey() {
  const raw = b64ToBytes(encryptionKey);
  if (raw.length !== 32) throw new Error("YT_TOKEN_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}
async function encrypt(value: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await cryptoKey(), new TextEncoder().encode(value));
  return `${bytesToB64(iv)}.${bytesToB64(new Uint8Array(cipher))}`;
}
async function decrypt(value: string) {
  const [iv, data] = value.split(".");
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64ToBytes(iv) }, await cryptoKey(), b64ToBytes(data));
  return new TextDecoder().decode(plain);
}
function safeReturnTo(value: unknown) {
  const allowed = new Set(["https://destroverse.in", "https://www.destroverse.in"]);
  if (typeof value !== "string" || !allowed.has(value)) throw new Error("The Clipadi site address is not allowed.");
  return value;
}
function checkedSlot(value: unknown) {
  const slot = Number(value);
  if (!Number.isInteger(slot) || slot < 1 || slot > 4) throw new Error("Choose a YouTube channel slot from 1 to 4.");
  return slot;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const callback = new URL(req.url).searchParams;
  if (req.method === "GET" && callback.has("code") && callback.has("state")) {
    const state = callback.get("state")!;
    const { data: row, error: stateError } = await admin.from("clipadi_youtube_oauth_states").select("*").eq("state", state).maybeSingle();
    if (stateError || !row || Date.parse(row.expires_at) < Date.now()) return new Response("This Google sign-in link expired. Start again from Clipadi Manager.", { status: 400 });
    await admin.from("clipadi_youtube_oauth_states").delete().eq("state", state);
    const destination = new URL(row.return_to);
    try {
      const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ code: callback.get("code")!, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code" }),
      });
      const token = await tokenResponse.json();
      if (!tokenResponse.ok || !token.refresh_token) throw new Error(token.error_description || "Google did not provide a renewable permission. Try connecting again and approve access.");
      const refreshTokenCipher = await encrypt(token.refresh_token);
      const { error } = await admin.from("clipadi_youtube_connections").upsert({ user_id: row.user_id, slot: row.slot, refresh_token_cipher: refreshTokenCipher, connected_at: new Date().toISOString() }, { onConflict: "user_id,slot" });
      if (error) throw error;
      destination.searchParams.set("yt_connected", String(row.slot));
    } catch (e) {
      destination.searchParams.set("yt_error", e instanceof Error ? e.message : "Google connection failed");
    }
    return htmlRedirect(destination.toString());
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return response({ error: "Sign in to Clipadi cloud sync first." }, 401);
  const userClient = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false } });
  const { data: auth, error: authError } = await userClient.auth.getUser();
  if (authError || !auth.user) return response({ error: "Your Clipadi sign-in expired. Sign in again." }, 401);
  try {
    const body = await req.json();
    const action = body.action;
    if (action === "start") {
      const slot = checkedSlot(body.slot), returnTo = safeReturnTo(body.returnTo), stateBytes = crypto.getRandomValues(new Uint8Array(32)), state = bytesToB64(stateBytes).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
      const { error } = await admin.from("clipadi_youtube_oauth_states").insert({ state, user_id: auth.user.id, slot, return_to: returnTo, expires_at: new Date(Date.now() + 10 * 60_000).toISOString() });
      if (error) throw error;
      const google = new URL("https://accounts.google.com/o/oauth2/v2/auth");
      google.search = new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, response_type: "code", scope: scopes, access_type: "offline", prompt: "consent select_account", include_granted_scopes: "true", state }).toString();
      return response({ authorizationUrl: google.toString() });
    }
    if (action === "status") {
      const { data, error } = await admin.from("clipadi_youtube_connections").select("slot").eq("user_id", auth.user.id);
      if (error) throw error;
      return response({ slots: (data || []).map((x) => x.slot) });
    }
    const slot = checkedSlot(body.slot);
    const { data: connection, error } = await admin.from("clipadi_youtube_connections").select("refresh_token_cipher").eq("user_id", auth.user.id).eq("slot", slot).maybeSingle();
    if (error) throw error;
    if (!connection) return response({ error: "This channel slot is not connected yet. Connect it once with Google." }, 404);
    const refreshToken = await decrypt(connection.refresh_token_cipher);
    if (action === "disconnect") {
      await fetch("https://oauth2.googleapis.com/revoke", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ token: refreshToken }) });
      const { error: deleteError } = await admin.from("clipadi_youtube_connections").delete().eq("user_id", auth.user.id).eq("slot", slot);
      if (deleteError) throw deleteError;
      return response({ disconnected: true });
    }
    if (action === "token") {
      const tokenResponse = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, grant_type: "refresh_token" }) });
      const token = await tokenResponse.json();
      if (!tokenResponse.ok) {
        if (token.error === "invalid_grant") await admin.from("clipadi_youtube_connections").delete().eq("user_id", auth.user.id).eq("slot", slot);
        return response({ error: token.error === "invalid_grant" ? "Google needs you to connect this channel again." : "Google could not renew this connection." }, 401);
      }
      return response({ accessToken: token.access_token });
    }
    return response({ error: "Unknown YouTube connection action." }, 400);
  } catch (e) {
    return response({ error: e instanceof Error ? e.message : "YouTube connection failed." }, 400);
  }
});
