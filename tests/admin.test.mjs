import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read=p=>readFileSync(new URL(`../${p}`,import.meta.url),"utf8");
const sql=read("supabase/001_setup_and_seed.sql");
test("all database tables have explicit grants and RLS; users cannot grant themselves admin access",()=>{
  for(const name of ["rc_seed_history","rc_admin_users","rc_menu_sections","rc_menu_categories","rc_menu_items","rc_special_weeks","rc_special_items"]){
    assert.ok(sql.includes(`alter table public.${name} enable row level security;`));
  }
  assert.match(sql,/grant select on public.rc_admin_users to authenticated/);
  assert.doesNotMatch(sql,/grant (?:insert|update|delete|all).*rc_admin_users to authenticated/);
  assert.match(sql,/rc_items_admin[\s\S]+?with check \(exists\(select 1 from public.rc_admin_users/);
  assert.match(sql,/rc_special_weeks_no_published_overlap exclude using gist/);
  assert.match(sql,/status='published' and \(now\(\) at time zone 'Africa\/Nairobi'\)::date between valid_from and valid_to/);
});
test("the SQL imports the approved 263 regular entries and eight specials idempotently",()=>{
  const d=JSON.parse(read("app/menu/menu-data.json"));
  for(const group of d.groups) for(const cat of group.categories) for(const item of cat.items) {
    assert.ok(sql.includes("'"+item.id+"'"),item.id);
  }
  for(const cat of d.specials.categories) for(const item of cat.items) assert.ok(sql.includes("'"+item.id+"'"),item.id);
  assert.match(sql,/if not exists \(select 1 from public.rc_seed_history/);
  assert.equal((sql.match(/on conflict \(id\) do nothing;/g)||[]).length,5);
  assert.match(sql,/2026-12-19.*2026-12-25.*published/);
});
test("server-only authorization, public uncached reads and admin-only server actions",()=>{
  const auth=read("lib/admin-auth.ts"), actions=read("app/admin/actions.ts"), pub=read("lib/public-menu.ts");
  assert.match(auth,/auth.getUser\(\)/);
  assert.match(auth,/rc_admin_users/);
  assert.match(actions,/^"use server"/);
  assert.match(actions,/await requireAdmin\(\)/);
  assert.match(pub,/mode:"unavailable",data:null/);
  assert.match(pub,/nairobiDate\(\)/);
  assert.match(read("app/menu/page.tsx"),/force-dynamic/);
  assert.match(read("proxy.ts"),/matcher: \["\/admin\/:path\*"\]/);
  assert.match(read("lib/supabase/server.ts"),/cache: "no-store"/);
});
test("admin supports menu and specials CRUD, confirmation and verified food tags",()=>{
  const a=read("app/admin/actions.ts");
  for(const action of ["saveCategory","saveItem","deleteItem","saveWeek","changeWeekStatus"]) assert.match(a,new RegExp(`function ${action}\\(`));
  assert.match(read("lib/admin-input.ts"),/form.get\("reviewed"\)!=="on"/);
  assert.match(a,/confirm_delete/);
  assert.match(a,/confirm_status/);
  assert.match(read("app/admin/item-form.tsx"),/I confirm that the kitchen has verified/);
  assert.match(read("app/admin/specials/page.tsx"),/Create draft/);
  assert.match(read("app/admin/login/page.tsx"),/Database setup is required/);
});
