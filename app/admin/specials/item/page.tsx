import Link from "next/link";
import { requireAdmin } from "../../../../lib/admin-auth";
import { safeId,uuid } from "../../../../lib/admin-input";
import { specialCategories, type ItemRow, type WeekRow } from "../../../../lib/menu-model";
import { deleteItem } from "../../actions";
import ItemForm from "../../item-form";
import { AdminShell, Feedback } from "../../ui";
export default async function SpecialItemPage({searchParams}:{searchParams:Promise<{week?:string;id?:string;category?:string}>}) {
  const {week,id,category}=await searchParams;
  const {client}=await requireAdmin();
  const valid=Boolean(week&&uuid(week));
  const [parent,record]=await Promise.all([
    valid?client.from("rc_special_weeks").select("*").eq("id",week!).maybeSingle():Promise.resolve({data:null,error:null}),
    valid&&id&&safeId(id)?client.from("rc_special_items").select("*").eq("week_id",week!).eq("id",id).maybeSingle():Promise.resolve({data:null,error:null}),
  ]);
  const weekRow=parent.data as WeekRow|null;
  const item=record.data as ItemRow|null;
  const selected=item?.category_id??(specialCategories.some(c=>c.id===category)?category:specialCategories[0].id)??specialCategories[0].id;
  const back="/admin/specials"+(valid?`?week=${week}`:"");
  return <AdminShell title={id?"Edit weekly special":"Add weekly special"} active="specials">
    <Link href={back} className="rc-admin-back">← Back to weekly specials</Link>
    {!weekRow||parent.error||record.error||(id&&!item)||weekRow.status==="archived"?<Feedback error="This item or editable specials week could not be loaded."/>:<>
      {weekRow.status==="published"&&<p className="rc-admin-warning">Changes are public on the valid dates of this published week.</p>}
      <ItemForm kind="special" item={item??undefined} categories={[...specialCategories]} category={selected} weekId={weekRow.id} back={back}/>
      {item&&<section className="rc-admin-card rc-admin-danger-zone"><h2>Delete special</h2><p>You may hide a dish instead by unchecking availability.</p><form action={deleteItem} className="rc-admin-form"><input type="hidden" name="kind" value="special"/><input type="hidden" name="id" value={item.id}/><input type="hidden" name="week_id" value={weekRow.id}/><label className="rc-admin-check"><input name="confirm_delete" type="checkbox" required/>Permanently delete this special</label><button className="rc-admin-danger">Delete special</button></form></section>}
    </>}
  </AdminShell>;
}
