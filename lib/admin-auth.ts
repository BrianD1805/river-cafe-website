import "server-only";
import { redirect } from "next/navigation";
import { createAdminClient } from "./supabase/server";

export async function getAdminSession() {
  try {
  const client = await createAdminClient();
  if (!client) return null;
  // getUser verifies the session against Supabase Auth, not untrusted cookies.
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) return null;
  const membership = await client.from("rc_admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  if (membership.error || !membership.data) return null;
  return { client, user };
  } catch { return null; }
}

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
