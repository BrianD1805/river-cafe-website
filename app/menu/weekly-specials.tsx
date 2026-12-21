import Image from "next/image";
import MenuItems from "./menu-items";
import type { MenuData } from "./menu-data";

const formatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
});

export default function WeeklySpecials({ specials }: { specials: MenuData["specials"] }) {
  const start = new Date(specials.validFrom + "T00:00:00Z");
  const end = new Date(specials.validTo + "T00:00:00Z");
  const dateLabel = specials.validFrom.slice(0, 7) === specials.validTo.slice(0, 7)
    ? `${start.getUTCDate()}–${formatter.format(end)}`
    : `${formatter.format(start)} – ${formatter.format(end)}`;
  return (
    <details id="WeeklySpecials" className="rc-menu-specials rc-menu-anchor" open>
      <summary className="rc-specials-banner">
        <span className="rc-specials-heading">
          <span id="weekly-specials-title" className="rc-specials-title">Weekly Specials <span className="rc-menu-chevron" aria-hidden="true" /></span>
          <span className="rc-specials-dates">Valid <time dateTime={specials.validFrom}>{dateLabel}</time></span>
          <span className="rc-specials-copy">Ask your waitron about availability and our daily specials.</span>
        </span>
        <span className="rc-specials-photo rc-menu-lunch-crop">
          <Image src="/images/menu/lunch.webp" alt="" fill sizes="(max-width: 599px) 100vw, 40vw" priority unoptimized />
        </span>
      </summary>
      <div className="rc-specials-categories">
        {specials.categories.map((category) => (
          <details key={category.id} className="rc-specials-category" data-special-category={category.id} open>
            <summary className="rc-specials-category-summary"><span>{category.title}</span><span className="rc-menu-chevron" aria-hidden="true" /></summary>
            <MenuItems items={category.items} />
          </details>
        ))}
      </div>
      <div className="rc-specials-social">
        <a href="https://www.instagram.com/rivercafenairobi/" target="_blank" rel="noopener noreferrer">
          Follow us on Instagram <strong>@RiverCafeNairobi</strong>
        </a>
      </div>
    </details>
  );
}
