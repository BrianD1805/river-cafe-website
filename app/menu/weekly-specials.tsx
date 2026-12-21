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
    <section id="WeeklySpecials" className="rc-menu-specials rc-menu-anchor" aria-labelledby="weekly-specials-title">
      <div className="rc-specials-banner">
        <div className="rc-specials-heading">
          <h2 id="weekly-specials-title">Weekly Specials</h2>
          <p className="rc-specials-dates">Valid <time dateTime={specials.validFrom}>{dateLabel}</time></p>
          <p>Ask your waitron about availability and our daily specials.</p>
        </div>
        <div className="rc-specials-photo">
          <Image src="/images/menu/lunch.webp" alt="" fill sizes="(max-width: 599px) 100vw, 40vw" priority unoptimized />
        </div>
      </div>
      <div className="rc-specials-categories">
        {specials.categories.map((category) => (
          <div key={category.id} className="rc-specials-category" data-special-category={category.id}>
            <h3>{category.title}</h3>
            <MenuItems items={category.items} />
          </div>
        ))}
      </div>
      <div className="rc-specials-social">
        <a href="https://www.instagram.com/rivercafenairobi/" target="_blank" rel="noopener noreferrer">
          Follow us on Instagram <strong>@RiverCafeNairobi</strong>
        </a>
      </div>
    </section>
  );
}
