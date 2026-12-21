import Link from "next/link";
import { requireAdmin } from "../../../../lib/admin-auth";
import { safeId } from "../../../../lib/admin-input";
import { ordered, type CategoryRow, type ItemRow, type SectionRow } from "../../../../lib/menu-model";
import { deleteItem } from "../../actions";
import ItemForm from "../../item-form";
import { AdminShell, Feedback } from "../../ui";
export default async function MenuItemPage({searchParams}:{searchParams:Promise<{id?:string;category?:string}>}) {
  const {id,category}=await searchParams;
  const {client}=await requireAdmin();
  const [cats,sections,record]=await Promise.all([
    client.from("rc_menu_categories").select("*"),client.from("rc_menu_sections").select("*"),
    id&&safeId(id)?client.from("rc_menu_items").select("*").eq("id",id).maybeSingle():Promise.resolve({data:null,error:null})
  ]);
  const item=record.data as ItemRow|null;
  const rows=ordered((cats.data??[]) as CategoryRow[]);
  const groups=ordered((sections.data??[]) as SectionRow[]);
  const selected=item?.category_id??category??rows[0]?.id??"";
  const parent=rows.find(x=>x.id===selected);
  const choices=groups.flatMap(g=>rows.filter(c=>c.section_id===g.id).map(c=>({id:c.id,title:`${g.title} — ${c.title}${c.active?"":" (hidden)"}`})));
  const back="/admin/menu"+(parent?`?section=${parent.section_id}`:"");
  return <AdminShell title={id?"Edit menu item":"Add menu item"} active="menu">
    <Link href={back} className="rc-admin-back">← Back to menu</Link>
    {cats.error||sections.error||record.error||(id&&!item)||!parent?<Feedback error="The menu item or category could not be loaded."/>:<>
      <ItemForm kind="menu" item={item??undefined} categories={choices} category={selected} back={back}/>
      {item&&<section className="rc-admin-card rc-admin-danger-zone"><h2>Delete item</h2><p>To set it temporarily unavailable, uncheck availability above instead.</p><form action={deleteItem} className="rc-admin-form"><input type="hidden" name="kind" value="menu"/><input type="hidden" name="id" value={item.id}/><input type="hidden" name="section_id" value={parent.section_id}/><label className="rc-admin-check"><input name="confirm_delete" type="checkbox" required/>Permanently delete this item</label><button className="rc-admin-danger">Delete item</button></form></section>}
    </>}
  </AdminShell>;
}
