import type { MenuItem } from "./menu-data";
import { allergenLabels, dietaryLabels } from "./food-info";

export default function MenuItems({ items, specials = false }: { items: MenuItem[]; specials?: boolean }) {
  return (
    <ul className={specials ? "rc-menu-items rc-menu-special-items" : "rc-menu-items"}>
      {items.map((item) => (
        <li className="rc-menu-item" key={item.id} data-menu-item={item.id}>
          <div className="rc-menu-item-line">
            <h4>{item.name}</h4>{specials && " "}
            {item.prices.length > 0 && (
              <span className="rc-menu-price">{item.prices.join(" · ")}</span>
            )}
            {!item.prices.length && !item.description && (
              <span className="rc-menu-price rc-menu-unpriced">Ask for price</span>
            )}
          </div>
          {Boolean(item.dietaryTags?.length) && (
            <ul className="rc-menu-dietary-tags" aria-label="Dietary information">
              {item.dietaryTags?.map((tag) => (
                <li key={tag} className="rc-menu-dietary-tag">
                  <span className="rc-menu-dietary-symbol" aria-hidden="true">{dietaryLabels[tag].symbol}</span>
                  {dietaryLabels[tag].label}
                </li>
              ))}
            </ul>
          )}
          {item.description && <p className="rc-menu-description">{item.description}</p>}
          {item.ingredients && (
            <p className="rc-menu-ingredients"><strong className={specials ? "rc-menu-visually-hidden" : undefined}>Listed ingredients:</strong> {item.ingredients}</p>
          )}
          {Boolean(item.allergens?.length) && (
            <p className="rc-menu-allergen-line">
              <span className="rc-menu-allergen-icon" aria-hidden="true">!</span>
              <span><strong>Contains:</strong> {item.allergens?.map((id) => allergenLabels[id]).join(", ")}</span>
            </p>
          )}
          {Boolean(item.mayContainAllergens?.length) && (
            <p className="rc-menu-allergen-line">
              <span className="rc-menu-allergen-icon" aria-hidden="true">!</span>
              <span><strong>May contain:</strong> {item.mayContainAllergens?.map((id) => allergenLabels[id]).join(", ")}</span>
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
