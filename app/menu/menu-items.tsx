import type { MenuItem } from "./menu-data";

export default function MenuItems({ items }: { items: MenuItem[] }) {
  return (
    <ul className="rc-menu-items">
      {items.map((item) => (
        <li className="rc-menu-item" key={item.id} data-menu-item={item.id}>
          <div className="rc-menu-item-line">
            <h4>{item.name}</h4>
            {item.prices.length > 0 && (
              <span className="rc-menu-price">{item.prices.join(" · ")}</span>
            )}
            {!item.prices.length && !item.description && (
              <span className="rc-menu-price rc-menu-unpriced">Ask for price</span>
            )}
          </div>
          {item.description && <p className="rc-menu-description">{item.description}</p>}
        </li>
      ))}
    </ul>
  );
}
