"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import type { MenuData, MenuGroup } from "./menu-data";
import { allergenLabels, dietaryLabels } from "./food-info";
import MenuItems from "./menu-items";
import WeeklySpecials from "./weekly-specials";

function searchable(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("en-GB");
}

// Use the original image dimensions so each photograph keeps its natural
// proportions, instead of cropping it into a narrow accordion thumbnail.
const sectionPhotoSizes: Record<string, { width: number; height: number }> = {
  "/images/menu/breakfast.webp": { width: 640, height: 516 },
  "/images/menu/lunch.webp": { width: 550, height: 422 },
  "/images/beverages.jpg": { width: 1920, height: 2382 },
};

function Group({ group, searching }: { group: MenuGroup; searching: boolean }) {
  const categories = group.categories.filter(category => group.categories.length > 1 || category.title !== group.title);
  const photoSize = group.image ? sectionPhotoSizes[group.image] ?? { width: 640, height: 480 } : null;
  return (
    <section id={group.id} className="rc-menu-group rc-menu-anchor" aria-labelledby={`${group.id}-title`}>
      {group.id === "Drinks" && <span className="rc-menu-anchor rc-menu-anchor-alias" id="Beverages" aria-hidden="true" />}
      <header className="rc-menu-group-divider">
        <h2 id={`${group.id}-title`}>{group.title}</h2>
      </header>
      {!searching && (group.image || categories.length > 0) && (
        <div className="rc-menu-group-intro">
          {group.image && photoSize && (
            <div className="rc-menu-group-photo">
              <Image src={group.image} alt="" width={photoSize.width} height={photoSize.height} sizes="(max-width: 599px) 90vw, 460px" unoptimized />
            </div>
          )}
          {categories.length > 0 && (
            <nav className="rc-menu-category-nav" aria-label={`${group.title} categories`}>
              {categories.map((category) => (
                <a href={`#${category.id}`} key={category.id}>{category.title}</a>
              ))}
            </nav>
          )}
        </div>
      )}
      <div className="rc-menu-categories">
        {group.categories.map((category) => (
          <section key={category.id} id={category.id} className="rc-menu-category rc-menu-anchor">
            {category.title !== group.title && <h3>{category.title}</h3>}
            <MenuItems items={category.items} />
          </section>
        ))}
      </div>
    </section>
  );
}

export default function MenuBrowser({ data }: { data: MenuData }) {
  const [query, setQuery] = useState("");
  const navRef = useRef<HTMLElement>(null);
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
        const id = window.location.hash.slice(1);
        const target = document.getElementById(id === "Beverages" ? "Drinks" : id);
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

  // The same navigation sits over the bottom of the hero and remains
  // sticky while browsing the menu. Make it opaque when it is pinned.
  useEffect(() => {
    let frame = 0;
    function updateNav() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const nav = navRef.current;
        if (!nav) return;
        const stickyTop = Number.parseFloat(getComputedStyle(nav).top) || 0;
        nav.dataset.stuck = String(nav.getBoundingClientRect().top <= stickyTop + 1);
      });
    }
    updateNav();
    window.addEventListener("scroll", updateNav, { passive: true });
    window.addEventListener("resize", updateNav);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateNav);
      window.removeEventListener("resize", updateNav);
    };
  }, []);

  function restoreMenu() {
    if (query) flushSync(() => setQuery(""));
  }

  return (
    <div className="rc-menu-page">
      <section className="rc-menu-hero" aria-labelledby="menu-title">
        <div className="rc-menu-hero-panel">
          <h1 id="menu-title">Menu</h1>
          <aside className="rc-menu-notices" aria-label="Prices and payment">
            <p>{data.notes.pricing.replace(/^Menu\s+/, "")}</p>
            <p>{data.notes.payment}</p>
          </aside>
        </div>
      </section>
      <nav ref={navRef} className="rc-menu-nav" aria-label="Menu sections">
        <div className="rc-menu-nav-inner">
          <a className="rc-menu-nav-special" href="#WeeklySpecials" onClick={restoreMenu}>Weekly Specials</a>
          {data.groups.map((group) => (
            <a key={group.id} href={`#${group.id}`} onClick={restoreMenu}>{group.navLabel}</a>
          ))}
        </div>
      </nav>
      <div className="rc-menu-container rc-menu-content">
        <div className="rc-menu-intro">
          <p>{data.notes.dailySpecials}</p>
          <p className="rc-menu-allergen-notice">Listed ingredients may not be complete. Please tell your waitron about any allergies or dietary requirements before ordering.</p>
        </div>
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

      </div>
    </div>
  );
}
