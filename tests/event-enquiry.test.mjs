import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { enquiryConfig, eventTypes, finishTimes, nairobiToday, startTimes, validateEventEnquiry } from "../app/events/enquiry-config.ts";
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("all three event pages retain existing URLs and use the corresponding event title, banner and form", () => {
  for(const [route, key, name, min, max] of [
    ["private-function","catering","event-catering",25,150],
    ["private-cocktail-function","cocktail","event-cocktail",1,450],
    ["newpage","aLaCarte","event-a-la-carte",1,80],
  ]){
    const config=enquiryConfig[key], page=read(`app/${route}/page.tsx`);
    assert.match(page,new RegExp(`<EventEnquiryPage config=\\{enquiryConfig\\.${key}\\} />`));
    assert.equal(config.formName,name);
    assert.equal(config.minGuests,min);
    assert.equal(config.maxGuests,max);
    assert.ok(readFileSync(new URL(`../public${config.image}`,import.meta.url)).length>1000);
    assert.doesNotMatch(page,/ComingSoon|therivercafekenya\.com/);
  }
  const shell=read("app/events/enquiry-page.tsx");
  assert.match(shell,/src=\{config.image\}/);
  assert.match(shell,/href="\/events"/);
  assert.match(shell,/<EventEnquiryForm config=\{config\} \/>/);
  assert.match(shell,/Monday to Friday/);
});

test("three unique Netlify forms preserve all nine event fields and static declaration matches client", () => {
  const blueprint=read("public/__forms.html");
  const client=read("app/events/event-enquiry-form.tsx");
  assert.deepEqual([...blueprint.matchAll(/<form name="([^"]+)"/g)].map(m=>m[1]),["contact","event-catering","event-cocktail","event-a-la-carte"]);
  const names=html=>[...html.matchAll(/<(?:input|textarea|select|CustomDropdown|CustomCalendar)\b[^>]*?\bname="([^"]+)"/g)].map(m=>m[1]).sort();
  const expected=["bot-field","email","event-date","event-type","finish-time","form-name","guest-count","more-info","name","phone","start-time"];
  assert.deepEqual(names(client),expected);
  for(const config of Object.values(enquiryConfig)){
    const definition=blueprint.match(new RegExp(`<form name="${config.formName}"[\\s\\S]*?<\\/form>`))[0];
    assert.match(definition,/data-netlify="true" netlify-honeypot="bot-field"/);
    assert.match(definition,new RegExp(`name="form-name" value="${config.formName}"`));
    assert.deepEqual(names(definition),expected);
    for(const opt of [...eventTypes,...startTimes.map(t=>t.label),...finishTimes.map(t=>t.label)])assert.ok(definition.includes(`<option>${opt}</option>`));
  }
  assert.match(client,/name=\{config.formName\}/);
  assert.match(client,/name="form-name" value=\{config.formName\}/);
  assert.match(client,/fetch\("\/__forms\.html"/);
  assert.match(client,/application\/x-www-form-urlencoded/);
  assert.match(client,/form\.reset\(\);[\s\S]*?setStatus\("success"\)/);
  assert.match(client,/if \(sending\.current\) return/);
  assert.match(client,/catch \{\s*setStatus\("error"\)/);
});

const today="2026-12-21"; // Monday
const payload = (overrides={}) => new URLSearchParams({
  name:"Test Guest",email:"test@example.invalid","event-type":"Corporate",
  "guest-count":"50","event-date":"2026-12-22","start-time":"6:30 pm","finish-time":"10:00 pm",...overrides,
});
test("event guest counts enforce only the published capacities and positive integers",()=>{
  for(const c of Object.values(enquiryConfig)){
    for(const n of [c.minGuests,c.maxGuests])assert.equal(validateEventEnquiry(payload({"guest-count":String(n)}),c,today),null);
    for(const n of [c.minGuests-1,c.maxGuests+1,25.5,0,-1,"","abc"])assert.equal(validateEventEnquiry(payload({"guest-count":String(n)}),c,today)?.field,"guest-count");
  }
});

test("event date uses Nairobi date, rejects invalid dates, weekends and past dates",()=>{
  assert.equal(nairobiToday(new Date("2026-12-20T22:05:00Z")),"2026-12-21");
  const c=enquiryConfig.catering;
  for(const date of ["2026-12-19","2026-12-20","2026-12-26","2026-12-27","2026-02-30","", "2026-12-18"]) {
    assert.equal(validateEventEnquiry(payload({"event-date":date}),c,today)?.field,"event-date",date);
  }
  for(const date of ["2026-12-21","2026-12-22","2026-12-25","2026-12-28"])assert.equal(validateEventEnquiry(payload({"event-date":date}),c,today),null,date);
});

test("original time selections are preserved and midnight finishing time is the next day",()=>{
  assert.equal(startTimes.length,6);
  assert.equal(finishTimes.length,5);
  assert.deepEqual([...eventTypes],["Corporate","Diplomatic","Product Launch","Private Party","Other"]);
  const c=enquiryConfig.cocktail;
  assert.equal(validateEventEnquiry(payload({"start-time":"9:00 pm","finish-time":"9:00 pm"}),c,today)?.field,"finish-time");
  for(const finish of ["10:00 pm","11:00 pm","12:00 am (next day)","1:00 am (next day)"]) {
    assert.equal(validateEventEnquiry(payload({"start-time":"9:00 pm","finish-time":finish}),c,today),null);
  }
  assert.equal(validateEventEnquiry(payload({"event-type":""}),c,today)?.field,"event-type");
  assert.equal(validateEventEnquiry(payload({name:" "}),c,today)?.field,"name");
});
