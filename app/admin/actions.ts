"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "../../lib/supabase/server";
import { requireAdmin } from "../../lib/admin-auth";
import { field, orderNumber, parseItem, safeId, uuid } from "../../lib/admin-input";
import { specialCategories, validWeek } from "../../lib/menu-model";

export type ActionState = { error?: string };
const menuUrl = (section?: string) => "/admin/menu" + (section ? "?section="+encodeURIComponent(section) : "");
const weeksUrl = (id?: string) => "/admin/specials" + (id ? "?week="+encodeURIComponent(id) : "");
function message(url: string, key: "message"|"error", value: string): never {
  redirect(url+(url.includes("?")?"&":"?")+key+"="+encodeURIComponent(value));
}
function refreshMenu() { revalidatePath("/menu"); revalidatePath("/admin"); }
const sections = ["Breakfast","Lunch","Drinks","AlcoholicBeverages","Cigarettes"];

export async function login(_state: ActionState, form: FormData): Promise<ActionState> {
  const email=field(form,"email"), password=String(form.get("password")??"");
  if (!email || !password || email.length>320 || password.length>1024) return {error:"Enter your email address and password."};
  let client;
  try { client=await createAdminClient(); } catch { return {error:"The database connection is not configured correctly."}; }
  if (!client) return {error:"Connect the Supabase project before signing in."};
  const {data,error}=await client.auth.signInWithPassword({email,password});
  if (error||!data.user) return {error:"Unable to sign in. Check your email and password."};
  const access=await client.from("rc_admin_users").select("user_id").eq("user_id",data.user.id).maybeSingle();
  if (access.error||!access.data) {
    await client.auth.signOut();
    return {error:"This account has not been authorised for River Café administration."};
  }
  redirect("/admin");
}

export async function logout() {
  const client=await createAdminClient();
  if (client) await client.auth.signOut();
  redirect("/admin/login");
}

export async function saveCategory(form: FormData) {
  const {client}=await requireAdmin();
  const id=field(form,"id"), section_id=field(form,"section_id"), title=field(form,"title");
  const sort_order=orderNumber(field(form,"sort_order"));
  const url=menuUrl(sections.includes(section_id)?section_id:undefined);
  if (!sections.includes(section_id)||!title||title.length>120||sort_order===null||(id&&!safeId(id))) message(url,"error","Enter a valid category title and display order.");
  const row={section_id,title,sort_order,active:form.get("active")==="on"};
  const result=id
    ? await client.from("rc_menu_categories").update(row).eq("id",id).select("id").single()
    : await client.from("rc_menu_categories").insert({id:crypto.randomUUID(),...row}).select("id").single();
  if (result.error) message(url,"error","Category could not be saved. Check the database connection.");
  refreshMenu();
  message(url,"message","Category saved.");
}

export async function saveItem(_state: ActionState, form: FormData): Promise<ActionState> {
  const {client}=await requireAdmin();
  const kind=field(form,"kind"), id=field(form,"id"), category_id=field(form,"category_id"), week_id=field(form,"week_id");
  if (!["menu","special"].includes(kind)||!safeId(category_id)||(id&&!safeId(id))) return {error:"Invalid item or category."};
  const parsed=parseItem(form);
  if ("error" in parsed) return {error:parsed.error};
  let back: string;
  let result;
  if (kind==="menu") {
    const parent=await client.from("rc_menu_categories").select("id,section_id").eq("id",category_id).maybeSingle();
    if (parent.error||!parent.data) return {error:"Select a valid menu category."};
    back=menuUrl(parent.data.section_id);
    const row={...parsed.value,category_id};
    result=id
      ? await client.from("rc_menu_items").update(row).eq("id",id).select("id").single()
      : await client.from("rc_menu_items").insert({id:crypto.randomUUID(),...row}).select("id").single();
  } else {
    if (!uuid(week_id)||!specialCategories.some(c=>c.id===category_id)) return {error:"Select a valid specials week and category."};
    const week=await client.from("rc_special_weeks").select("id,status").eq("id",week_id).maybeSingle();
    if (week.error||!week.data||week.data.status==="archived") return {error:"An archived or missing week cannot be edited."};
    back=weeksUrl(week_id);
    const row={...parsed.value,category_id,week_id};
    result=id
      ? await client.from("rc_special_items").update(row).eq("id",id).eq("week_id",week_id).select("id").single()
      : await client.from("rc_special_items").insert({id:crypto.randomUUID(),...row}).select("id").single();
  }
  if (result.error) return {error:"Item could not be saved. Check your input and database connection."};
  refreshMenu();
  message(back,"message","Item saved.");
}

export async function deleteItem(form: FormData) {
  const {client}=await requireAdmin();
  const kind=field(form,"kind"),id=field(form,"id"),week=field(form,"week_id"),section=field(form,"section_id");
  const url=kind==="special"?weeksUrl(week):menuUrl(section);
  if (!safeId(id)||form.get("confirm_delete")!=="on"||!["menu","special"].includes(kind)) message(url,"error","Confirm deletion before removing an item.");
  let result;
  if (kind==="menu") {
    result=await client.from("rc_menu_items").delete().eq("id",id).select("id").single();
  } else {
    if (!uuid(week)) message(weeksUrl(),"error","Invalid week.");
    const parent=await client.from("rc_special_weeks").select("status").eq("id",week).maybeSingle();
    if (parent.error||!parent.data||parent.data.status==="archived") message(url,"error","Archived weeks cannot be edited.");
    result=await client.from("rc_special_items").delete().eq("id",id).eq("week_id",week).select("id").single();
  }
  if (result.error) message(url,"error","Item could not be deleted.");
  refreshMenu();
  message(url,"message","Item deleted.");
}

export async function saveWeek(form: FormData) {
  const {client}=await requireAdmin();
  const id=field(form,"id"),valid_from=field(form,"valid_from"),valid_to=field(form,"valid_to");
  const url=weeksUrl(id||undefined);
  if (!validWeek(valid_from,valid_to)||(id&&!uuid(id))) message(url,"error","Enter a valid date range (1–32 days).");
  if (id) {
    const result=await client.from("rc_special_weeks").update({valid_from,valid_to}).eq("id",id).eq("status","draft").select("id").single();
    if (result.error) message(url,"error","Only draft dates can be changed.");
    refreshMenu();
    message(url,"message","Dates saved.");
  }
  const result=await client.from("rc_special_weeks").insert({valid_from,valid_to,status:"draft"}).select("id").single();
  if (result.error) message(weeksUrl(),"error","Unable to create the draft.");
  message(weeksUrl(result.data.id),"message","New specials draft created.");
}

export async function changeWeekStatus(form: FormData) {
  const {client}=await requireAdmin();
  const id=field(form,"id"),operation=field(form,"operation"),url=weeksUrl(id);
  if (!uuid(id)||!["publish","archive"].includes(operation)) message(weeksUrl(),"error","Invalid week selection.");
  if (form.get("confirm_status")!=="on") message(url,"error","Confirm the publication or archive action.");
  if (operation==="publish") {
    const items=await client.from("rc_special_items").select("id",{count:"exact",head:true}).eq("week_id",id).eq("active",true);
    if (items.error||!items.count) message(url,"error","Add at least one available special before publishing.");
    const result=await client.from("rc_special_weeks").update({status:"published"}).eq("id",id).eq("status","draft").select("id").single();
    if (result.error) message(url,"error",result.error.code==="23P01"?"A published week overlaps these dates. Adjust the draft dates or archive the other week.":"Only a draft week can be published.");
    refreshMenu();
    message(url,"message","Week published. It will show on its valid Nairobi dates.");
  }
  const result=await client.from("rc_special_weeks").update({status:"archived"}).eq("id",id).in("status",["draft","published"]).select("id").single();
  if (result.error) message(url,"error","Week could not be archived.");
  refreshMenu();
  message(url,"message","Week archived.");
}
