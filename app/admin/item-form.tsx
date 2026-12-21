"use client";
import { startTransition, useActionState } from "react";
import Link from "next/link";
import { allergenLabels, dietaryLabels } from "../menu/food-info";
import type { ItemRow } from "../../lib/menu-model";
import { saveItem, type ActionState } from "./actions";
export default function ItemForm({kind,item,categories,category,weekId,back}:{kind:"menu"|"special";item?:ItemRow;categories:{id:string;title:string}[];category:string;weekId?:string;back:string}) {
  const [state,dispatch,pending]=useActionState(saveItem,{} as ActionState);
  return <form className="rc-admin-card rc-admin-form rc-admin-editor" onSubmit={event=>{event.preventDefault();const data=new FormData(event.currentTarget);startTransition(()=>dispatch(data));}}>
    <input type="hidden" name="kind" value={kind}/><input type="hidden" name="id" value={item?.id??""}/><input type="hidden" name="week_id" value={weekId??""}/>
    <label>Item name<input name="name" defaultValue={item?.name??""} maxLength={250} required/></label>
    <div className="rc-admin-form-grid"><label>Category<select name="category_id" defaultValue={category} required>{categories.map(c=><option value={c.id} key={c.id}>{c.title}</option>)}</select></label><label>Display order<input name="sort_order" type="number" min="0" max="99999" defaultValue={item?.sort_order??100} required/></label></div>
    <label>Description<textarea name="description" rows={4} maxLength={4000} defaultValue={item?.description??""}/></label>
    <label>Listed ingredients<textarea name="ingredients" rows={4} maxLength={4000} defaultValue={item?.ingredients??""}/></label>
    <label>Prices (KES)<textarea name="prices" rows={3} defaultValue={item?.prices.join("\n")??""} placeholder="1,500/-"/></label>
    <p className="rc-admin-help">One published price or price variant per line. Preserve labels for different sizes or options.</p>
    <label className="rc-admin-check rc-admin-available"><input type="checkbox" name="active" defaultChecked={item?.active??true}/>Available on the public menu</label>
    <fieldset><legend>Dietary information</legend><div className="rc-admin-options">{Object.entries(dietaryLabels).map(([id,value])=><label key={id} className="rc-admin-check"><input type="checkbox" name="dietary_tags" value={id} defaultChecked={item?.dietary_tags?.some(v=>v===id)}/><span className="rc-admin-chip">{value.symbol}</span>{value.label}</label>)}</div></fieldset>
    <fieldset><legend>Allergens</legend><p className="rc-admin-help">Use Contains for confirmed ingredient allergens and May contain for confirmed cross-contact information. Unchecked options do not mean allergen-free.</p>
      <div className="rc-admin-allergen-table"><div className="rc-admin-allergen-head"><strong>Allergen</strong><strong>Contains</strong><strong>May contain</strong></div>{Object.entries(allergenLabels).map(([id,label])=><div className="rc-admin-allergen-row" key={id}><span>{label}</span><label><input type="checkbox" name="allergens" value={id} aria-label={`Contains ${label}`} defaultChecked={item?.allergens?.some(v=>v===id)}/></label><label><input type="checkbox" name="may_contain_allergens" value={id} aria-label={`May contain ${label}`} defaultChecked={item?.may_contain_allergens?.some(v=>v===id)}/></label></div>)}</div>
      <label className="rc-admin-check"><input type="checkbox" name="reviewed"/>I confirm that the kitchen has verified the selected dietary and allergen information.</label>
      {item?.food_reviewed_at&&<p className="rc-admin-help">Last confirmed: {new Date(item.food_reviewed_at).toLocaleDateString("en-GB",{timeZone:"Africa/Nairobi"})}. Reconfirm any retained labels before saving.</p>}
    </fieldset>
    {state.error&&<p className="rc-admin-feedback rc-admin-error" role="alert">{state.error}</p>}
    <div className="rc-admin-form-actions"><button type="submit" className="rc-admin-primary" disabled={pending}>{pending?"Saving…":"Save item"}</button><Link href={back} className="rc-admin-secondary">Cancel</Link></div>
  </form>;
}
