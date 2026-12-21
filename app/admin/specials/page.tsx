import Link from "next/link";
import { requireAdmin } from "../../../lib/admin-auth";
import { nairobiDate, ordered, specialCategories, type ItemRow, type WeekRow } from "../../../lib/menu-model";
import { changeWeekStatus, saveWeek } from "../actions";
import { AdminShell, Feedback, PriceText } from "../ui";
function weekLabel(week:WeekRow,today:string) {
  if(week.status!=="published") return week.status==="draft"?"Draft":"Archived";
  if(week.valid_from>today)return "Scheduled";
  if(week.valid_to<today)return "Expired";
  return "Live now";
}
type Params={week?:string;message?:string;error?:string};
export default async function SpecialsPage({searchParams}:{searchParams:Promise<Params>}) {
  const params=await searchParams;
  const {client}=await requireAdmin();
  const today=nairobiDate();
  const datesEnd=new Date(Date.parse(today)+6*86400000).toISOString().slice(0,10);
  const result=await client.from("rc_special_weeks").select("*").order("valid_from",{ascending:false}).order("created_at",{ascending:false});
  const weeks=(result.data??[]) as WeekRow[];
  const selected=weeks.find(w=>w.id===params.week)??weeks.find(w=>w.status==="published"&&w.valid_from<=today&&w.valid_to>=today)??weeks[0];
  const itemsResult=selected?await client.from("rc_special_items").select("*").eq("week_id",selected.id):{data:[],error:null};
  const items=ordered((itemsResult.data??[]) as ItemRow[]);
  return <AdminShell title="Weekly Specials" subtitle="Prepare a draft, add dishes, then publish for the chosen dates. The website uses Nairobi dates." active="specials">
    <Feedback message={params.message} error={params.error}/>
    {(result.error||itemsResult.error)&&<Feedback error="Specials could not be loaded. Check database setup."/>}
    <section className="rc-admin-card"><h2>Create a new specials week</h2><form className="rc-admin-inline-form rc-admin-form" action={saveWeek}><label>Valid from<input type="date" name="valid_from" defaultValue={today} required/></label><label>Valid to (inclusive)<input type="date" name="valid_to" defaultValue={datesEnd} required/></label><button className="rc-admin-primary">Create draft</button></form></section>
    <div className="rc-admin-week-layout">
      <aside className="rc-admin-card rc-admin-week-list"><h2>Specials weeks</h2>{!weeks.length&&<p>No weeks yet.</p>}{weeks.map(week=><Link href={`/admin/specials?week=${week.id}`} key={week.id} aria-current={selected?.id===week.id?"page":undefined}><strong>{week.valid_from} to {week.valid_to}</strong><span className={weekLabel(week,today)==="Live now"?"rc-admin-chip":"rc-admin-chip rc-admin-chip-muted"}>{weekLabel(week,today)}</span></Link>)}</aside>
      <div className="rc-admin-week-content">
        {selected&&<>
          <section className="rc-admin-card">
            <div className="rc-admin-card-heading"><div><h2>{selected.valid_from} to {selected.valid_to}</h2><span className="rc-admin-chip">{weekLabel(selected,today)}</span></div></div>
            {selected.status==="draft"&&<form action={saveWeek} className="rc-admin-form rc-admin-inline-form"><input type="hidden" name="id" value={selected.id}/><label>Valid from<input type="date" name="valid_from" defaultValue={selected.valid_from} required/></label><label>Valid to<input type="date" name="valid_to" defaultValue={selected.valid_to} required/></label><button className="rc-admin-secondary">Save dates</button></form>}
            {selected.status==="published"&&<p className="rc-admin-warning">Edits to this published week take effect on the website during its valid dates. Archive it to remove it from publication.</p>}
            {selected.status==="archived"&&<p className="rc-admin-help">Archived weeks are retained for reference and cannot be edited here.</p>}
            {selected.status!=="archived"&&<div className="rc-admin-status-actions">
              {selected.status==="draft"&&<form action={changeWeekStatus} className="rc-admin-form"><input type="hidden" name="id" value={selected.id}/><input type="hidden" name="operation" value="publish"/><label className="rc-admin-check"><input name="confirm_status" type="checkbox" required/>I confirm these specials are ready to publish.</label><button className="rc-admin-primary">Publish week</button></form>}
              <form action={changeWeekStatus} className="rc-admin-form"><input type="hidden" name="id" value={selected.id}/><input type="hidden" name="operation" value="archive"/><label className="rc-admin-check"><input name="confirm_status" type="checkbox" required/>Archive this week</label><button className="rc-admin-secondary">Archive</button></form>
            </div>}
          </section>
          {specialCategories.map(cat=>{
            const rows=items.filter(i=>i.category_id===cat.id);
            return <section className="rc-admin-card rc-admin-category" key={cat.id}><div className="rc-admin-card-heading"><h2>{cat.title}</h2>{selected.status!=="archived"&&<Link className="rc-admin-primary" href={`/admin/specials/item?week=${selected.id}&category=${cat.id}`}>+ Add special</Link>}</div>
              {rows.length?<ul className="rc-admin-items">{rows.map(item=><li key={item.id}><div><strong>{item.name}</strong><span className={item.active?"rc-admin-chip":"rc-admin-chip rc-admin-chip-muted"}>{item.active?"Available":"Hidden"}</span></div><PriceText prices={item.prices}/>{selected.status!=="archived"&&<Link className="rc-admin-secondary" href={`/admin/specials/item?week=${selected.id}&id=${encodeURIComponent(item.id)}`}>Edit</Link>}</li>)}</ul>:<p className="rc-admin-empty">No specials in this category.</p>}
            </section>;
          })}
        </>}
      </div>
    </div>
  </AdminShell>;
}
