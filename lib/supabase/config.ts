// Server-only runtime configuration; never use a service-role or secret key.
export function supabaseConfig() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url && !key) return null;
  if (!url || !key) throw new Error("Incomplete Supabase configuration");
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && ["localhost","127.0.0.1"].includes(parsed.hostname))) {
    throw new Error("Invalid Supabase URL");
  }
  let allowed = key.startsWith("sb_publishable_");
  if (!allowed) {
    try { allowed = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role === "anon"; }
    catch { allowed = false; }
  }
  if (!allowed) throw new Error("Use the Supabase publishable or legacy anon key, not a secret key");
  return { url: parsed.origin, key };
}

export const authCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
