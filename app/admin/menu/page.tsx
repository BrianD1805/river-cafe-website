import Link from "next/link";
import { requireAdmin } from "../../../lib/admin-auth";
import { ordered, type CategoryRow, type ItemRow, type SectionRow } from "../../../lib/menu-model";
import { saveCategory } from "../actions";
import { AdminShell, Feedback, PriceText } from "../ui";

type Params={section?:string;q?:string;message?:string;error?:string};
export default async function AdminMenuPage({searchParams}:{searchParams:Promise<Params>}) {
  const params=await searchParams;
  const {client}=await requireAdmin();
  const [s,c,i]=await Promise.all([
    client.from("rc_menu_sections").select("*"),
    client.from("rc_menu_categories").select("*"),
    client.from("rc_menu_items").select("id,category_id,name,prices,description,ingredients,active,sort_order"),
  ]);
  const sections=ordered((s.data??[]) as SectionRow[]), categories=ordered((c.data??[]) as CategoryRow[]);
  const selected=sections.some(x=>x.id===params.section)?params.section:sections[0]?.id;
  const current=categories.filter(x=>x.section_id===selected);
  const items=ordered((i.data??[]) as ItemRow[]);
  const q=(params.q??"").trim().toLowerCase();
  return <AdminShell title="Menu management" subtitle="Changes to available menu items are reflected on the website without a new deployment." active="menu">
    <Feedback message={params.message} error={params.error}/>
    {(s.error||c.error||i.error)&&<Feedback error="The menu could not be loaded. Run the database setup and check the connection."/>}
    <nav aria-label="Menu sections" className="rc-admin-tabs">{sections.map(section=><Link key={section.id} aria-current={selected===section.id?"page":undefined} href={`/admin/menu?section=${section.id}`}>{section.title}</Link>)}</nav>
    {selected&&<>
      <form method="get" className="rc-admin-search"><input type="hidden" name="section" value={selected}/><label>Search this section<input name="q" defaultValue={params.q??""} placeholder="Name or ingredients"/></label><button className="rc-admin-primary">Search</button>{q&&<Link href={`/admin/menu?section=${selected}`} className="rc-admin-secondary">Clear</Link>}</form>
      <details className="rc-admin-card rc-admin-category-create">
        <summary>Add a category</summary>
        <form action={saveCategory} className="rc-admin-form rc-admin-inline-form"><input type="hidden" name="section_id" value={selected}/><label>Category title<input name="title" required maxLength={120}/></label><label>Display order<input name="sort_order" type="number" min="0" max="99999" defaultValue={current.length*10+10} required/></label><label className="rc-admin-check"><input type="checkbox" name="active" defaultChecked/> Visible</label><button className="rc-admin-primary">Add category</button></form>
      </details>
    </>}
    {current.map(cat=>{
      const rows=items.filter(item=>item.category_id===cat.id&&(!q||[item.name,item.description,item.ingredients].join(" ").toLowerCase().includes(q)));
      if(q&&!rows.length)return null;
      return <section className="rc-admin-card rc-admin-category" key={cat.id}>
        <div className="rc-admin-card-heading"><div><h2>{cat.title}</h2><span className={cat.active?"rc-admin-chip":"rc-admin-chip rc-admin-chip-muted"}>{cat.active?"Visible":"Hidden category"}</span></div><Link className="rc-admin-primary" href={`/admin/menu/item?category=${encodeURIComponent(cat.id)}`}>+ Add item</Link></div>
        <details className="rc-admin-category-settings"><summary>Edit category</summary><form action={saveCategory} className="rc-admin-form rc-admin-inline-form"><input type="hidden" name="id" value={cat.id}/><input type="hidden" name="section_id" value={cat.section_id}/><label>Category title<input name="title" defaultValue={cat.title} required maxLength={120}/></label><label>Display order<input type="number" name="sort_order" min="0" max="99999" defaultValue={cat.sort_order} required/></label><label className="rc-admin-check"><input type="checkbox" name="active" defaultChecked={cat.active}/>Visible</label><button className="rc-admin-secondary">Save category</button></form></details>
        {rows.length?<ul className="rc-admin-items">{rows.map(item=><li key={item.id}><div><strong>{item.name}</strong><span className={item.active?"rc-admin-chip":"rc-admin-chip rc-admin-chip-muted"}>{item.active?"Available":"Hidden"}</span></div><PriceText prices={item.prices}/><Link className="rc-admin-secondary" href={`/admin/menu/item?id=${encodeURIComponent(item.id)}`}>Edit</Link></li>)}</ul>:<p className="rc-admin-empty">No items in this category.</p>}
      </section>;
    })}
    {q&&!items.some(i=>current.some(c=>c.id===i.category_id)&&[i.name,i.description,i.ingredients].join(" ").toLowerCase().includes(q))&&<p>No matching items.</p>}
  </AdminShell>;
}
