import Link from "next/link";
import { requireAdmin } from "../../lib/admin-auth";
import { nairobiDate } from "../../lib/menu-model";
import { AdminShell } from "./ui";
export default async function AdminPage() {
  const {client,user}=await requireAdmin();
  const today=nairobiDate();
  const [items,categories,weeks,current]=await Promise.all([
    client.from("rc_menu_items").select("id",{count:"exact",head:true}),
    client.from("rc_menu_categories").select("id",{count:"exact",head:true}),
    client.from("rc_special_weeks").select("id",{count:"exact",head:true}).eq("status","draft"),
    client.from("rc_special_weeks").select("id,valid_from,valid_to").eq("status","published").lte("valid_from",today).gte("valid_to",today).maybeSingle(),
  ]);
  const error=items.error||categories.error||weeks.error||current.error;
  return <AdminShell title="Administration" subtitle={`Signed in as ${user.email ?? "authorised staff"}`} active="overview">
    {error?<p className="rc-admin-feedback rc-admin-error" role="alert">Unable to load all database information. Check the setup SQL and connection.</p>:null}
    <div className="rc-admin-stats">
      <section className="rc-admin-card"><p>Regular menu items</p><strong>{items.count??"—"}</strong></section>
      <section className="rc-admin-card"><p>Categories</p><strong>{categories.count??"—"}</strong></section>
      <section className="rc-admin-card"><p>Specials drafts</p><strong>{weeks.count??"—"}</strong></section>
    </div>
    <div className="rc-admin-grid">
      <section className="rc-admin-card"><h2>Menu management</h2><p>Add, edit, price and organise dishes, drinks and dietary information.</p><Link className="rc-admin-primary" href="/admin/menu">Manage menu</Link></section>
      <section className="rc-admin-card"><h2>Weekly Specials</h2><p>{current.data?`Published week: ${current.data.valid_from} to ${current.data.valid_to}`:"No currently published specials week."}</p><Link className="rc-admin-primary" href={current.data?`/admin/specials?week=${current.data.id}`:"/admin/specials"}>Manage specials</Link></section>
    </div>
  </AdminShell>;
}
