"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import type { MenuData, MenuGroup } from "./menu-data";
import { allergenLabels, dietaryLabels } from "./food-info";
import MenuItems from "./menu-items";
import WeeklySpecials from "./weekly-specials";

function searchable(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("en-GB");
}

// Native disclosures provide keyboard/walk-up support. Explicitly reveal the
// target and its ancestors so deep links also work inside collapsed panels.
function revealDestination(id: string) {
  const destination = document.getElementById(id === "Beverages" ? "Drinks" : id);
  if (!destination) return null;
  for (let element: HTMLElement | null = destination; element; element = element.parentElement) {
    if (element instanceof HTMLDetailsElement) element.open = true;
  }
  return destination;
}

function Group({ group, searching }: { group: MenuGroup; searching: boolean }) {
  const singleCategory = group.categories.length === 1;
  return (
    <details id={group.id} className="rc-menu-group rc-menu-anchor" open={searching}>
      <summary className={`rc-menu-group-header${group.image ? " rc-menu-group-with-photo" : ""}`}>
        <span className="rc-menu-group-title">
          <span className="rc-menu-group-name">{group.title}</span>
          <span className="rc-menu-chevron" aria-hidden="true" />
        </span>
        {group.image && (
          <span className={`rc-menu-group-image${group.id === "Lunch" ? " rc-menu-lunch-crop" : ""}`}>
            <Image src={group.image} alt="" fill sizes="(max-width: 599px) 33vw, 300px" unoptimized />
          </span>
        )}
      </summary>
      {group.id === "Drinks" && <span className="rc-menu-anchor rc-menu-anchor-alias" id="Beverages" aria-hidden="true" />}
      {!searching && !singleCategory && (
        <nav className="rc-menu-category-nav" aria-label={`${group.title} categories`}>
          {group.categories.map((category) => (
            <a href={`#${category.id}`} key={category.id} onClick={() => revealDestination(category.id)}>{category.title}</a>
          ))}
        </nav>
      )}
      <div className="rc-menu-categories">
        {group.categories.map((category) => singleCategory ? (
          <div key={category.id} id={category.id} className="rc-menu-category rc-menu-category-single rc-menu-anchor">
            {category.title !== group.title && <h3>{category.title}</h3>}
            <MenuItems items={category.items} />
          </div>
        ) : (
          <details key={category.id} id={category.id} className="rc-menu-category rc-menu-category-accordion rc-menu-anchor" open={searching}>
            <summary className="rc-menu-category-summary">
              <span>{category.title}</span>
              <span className="rc-menu-chevron" aria-hidden="true" />
            </summary>
            <div className="rc-menu-category-items"><MenuItems items={category.items} /></div>
          </details>
        ))}
      </div>
    </details>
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
            searchable([
              group.title, category.title, item.name, item.description, item.ingredients,
              ...(item.dietaryTags ?? []).map(tag => dietaryLabels[tag].label),
              ...(item.allergens ?? []).map(id => allergenLabels[id]),
              ...(item.mayContainAllergens ?? []).map(id => allergenLabels[id]),
            ].join(" ")).includes(search),
          ),
        })).filter((category) => category.items.length > 0),
      })).filter((group) => group.categories.length > 0)
    : data.groups;
  const results = filteredGroups.reduce((total, group) =>
    total + group.categories.reduce((n, category) => n + category.items.length, 0), 0);

  useEffect(() => {
    let frame = 0;
    function followHash() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!window.location.hash) return;
        const target = revealDestination(window.location.hash.slice(1));
        if (target) target.scrollIntoView({ block: "start", behavior: "instant" });
      });
    }
    followHash();
    window.addEventListener("hashchange", followHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", followHash);
    };
  }, []);

  function restoreMenu(id: string) {
    if (query) flushSync(() => setQuery(""));
    revealDestination(id);
  }

  return (
    <div className="rc-menu-page">
      <section className="rc-menu-intro" aria-labelledby="menu-title">
        <div className="rc-menu-container">
          <h1 id="menu-title">Menu</h1>
          <p>{data.notes.dailySpecials}</p>
          <p className="rc-menu-allergen-notice">Listed ingredients may not be complete. Please tell your waitron about any allergies or dietary requirements before ordering.</p>
        </div>
      </section>
      <nav className="rc-menu-nav" aria-label="Menu sections">
        <div className="rc-menu-nav-inner">
          <a className="rc-menu-nav-special" href="#WeeklySpecials" onClick={() => restoreMenu("WeeklySpecials")}>Weekly Specials</a>
          {data.groups.map((group) => (
            <a key={group.id} href={`#${group.id}`} onClick={() => restoreMenu(group.id)}>{group.navLabel}</a>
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
