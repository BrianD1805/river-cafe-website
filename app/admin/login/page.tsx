import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseConfig } from "../../../lib/supabase/config";
import { getAdminSession } from "../../../lib/admin-auth";
import LoginForm from "./login-form";
export default async function LoginPage() {
  let configured=false;
  let configurationError=false;
  try { configured=Boolean(supabaseConfig()); } catch { configurationError=true; }
  if (configured && await getAdminSession()) redirect("/admin");
  return <div className="rc-admin-login">
    <Link href="/" className="rc-admin-brand rc-admin-login-brand"><Image src="/images/logo.png" width={43} height={73} alt="" unoptimized/><span>The River Café <small>Administration</small></span></Link>
    <section className="rc-admin-card rc-admin-login-card">
      <h1>Admin sign in</h1><p>For authorised River Café staff.</p>
      {configured ? <LoginForm/> : <div className="rc-admin-feedback rc-admin-error" role="status">{configurationError?"Supabase configuration is incomplete or invalid.":"Database setup is required before staff can sign in."} Add the two project environment variables and run the setup SQL.</div>}
      <Link href="/" className="rc-admin-back">← Back to website</Link>
    </section>
  </div>;
}
