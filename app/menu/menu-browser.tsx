"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import type { MenuData, MenuGroup } from "./menu-data";
import MenuItems from "./menu-items";
import WeeklySpecials from "./weekly-specials";

function searchable(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("en-GB");
}

function Group({ group, searching }: { group: MenuGroup; searching: boolean }) {
  return (
    <section id={group.id} className="rc-menu-group rc-menu-anchor" aria-labelledby={`heading-${group.id}`}>
      {group.id === "Drinks" && <span className="rc-menu-anchor rc-menu-anchor-alias" id="Beverages" aria-hidden="true" />}
      <div className={`rc-menu-group-header${group.image ? " rc-menu-group-with-photo" : ""}`}>
        <div>
          <h2 id={`heading-${group.id}`}>{group.title}</h2>
        </div>
        {group.image && (
          <div className="rc-menu-group-image">
            <Image src={group.image} alt="" fill sizes="(max-width: 599px) 33vw, 300px" unoptimized />
          </div>
        )}
      </div>
      {!searching && group.categories.length > 1 && (
        <nav className="rc-menu-category-nav" aria-label={`${group.title} categories`}>
          {group.categories.map((category) => <a href={`#${category.id}`} key={category.id}>{category.title}</a>)}
        </nav>
      )}
      <div className="rc-menu-categories">
        {group.categories.map((category) => (
          <div key={category.id} id={category.id} className="rc-menu-category rc-menu-anchor">
            {category.title !== group.title && <h3>{category.title}</h3>}
            <MenuItems items={category.items} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function MenuBrowser({ data }: { data: MenuData }) {
  const [query, setQuery] = useState("");
  const search = searchable(query.trim());
  const filteredGroups = search
    ? data.groups.map((group) => ({
        ...group,
        categories: group.categories.map((category) => ({
          ...category,
          items: category.items.filter((item) =>
            searchable([group.title, category.title, item.name, item.description].join(" ")).includes(search),
          ),
        })).filter((category) => category.items.length > 0),
      })).filter((group) => group.categories.length > 0)
    : data.groups;
  const results = filteredGroups.reduce((total, group) =>
    total + group.categories.reduce((n, category) => n + category.items.length, 0), 0);

  function restoreMenu() {
    // Restore all anchor destinations before the browser handles the link.
    if (query) flushSync(() => setQuery(""));
  }

  return (
    <div className="rc-menu-page">
      <section className="rc-menu-intro" aria-labelledby="menu-title">
        <div className="rc-menu-container">
          <h1 id="menu-title">Menu</h1>
          <p>{data.notes.dailySpecials}</p>
        </div>
      </section>
      <nav className="rc-menu-nav" aria-label="Menu sections">
        <div className="rc-menu-nav-inner">
          <a className="rc-menu-nav-special" href="#WeeklySpecials" onClick={restoreMenu}>Weekly Specials</a>
          {data.groups.map((group) => (
            <a key={group.id} href={`#${group.id}`} onClick={restoreMenu}>{group.navLabel}</a>
          ))}
        </div>
      </nav>
      <div className="rc-menu-container rc-menu-content">
        <WeeklySpecials specials={data.specials} />
        <div className="rc-menu-regular-heading">
          <div>
            <h2>Explore our menu</h2>
            <p>All prices in Kenyan shillings (KES).</p>
          </div>
          <div className="rc-menu-search">
            <label htmlFor="menu-search">Search the regular menu</label>
            <div className="rc-menu-search-field">
              <span className="rc-menu-search-icon" aria-hidden="true" />
              <input type="search" id="menu-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search dishes, drinks or ingredients" />
              {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear menu search">Clear</button>}
            </div>
          </div>
        </div>
        <p className="rc-menu-results" aria-live="polite">{search ? `${results} matching menu ${results === 1 ? "item" : "items"}` : ""}</p>
        {search && !results && <p className="rc-menu-no-results">No matching items. Try another search or clear the search to see the full menu.</p>}
        {filteredGroups.map((group) => <Group key={group.id} group={group} searching={Boolean(search)} />)}
        <aside className="rc-menu-notices" aria-label="Prices and payment">
          <p>{data.notes.pricing}</p>
          <p>{data.notes.payment}</p>
        </aside>
      </div>
    </div>
  );
}
