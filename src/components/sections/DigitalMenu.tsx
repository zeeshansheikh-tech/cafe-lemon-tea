"use client";

import Image from "next/image";
import { fullCatalog, menuCategories, type Beverage } from "../showcase/collection";
import styles from "./sections.module.css";

function scrollToDrink(drink: Beverage) {
  const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  if (drink.category === "coconut-water") {
    document.getElementById("coconut-experience")?.scrollIntoView({ behavior });
    return;
  }
  window.dispatchEvent(new CustomEvent("cafe:select-tea", { detail: drink.id }));
  document.getElementById("beverage-menu")?.scrollIntoView({ behavior });
}

export function DigitalMenu() {
  return (
    <section id="digital-menu" className={styles.menuSection} aria-labelledby="digital-menu-title">
      <span className={styles.menuLeafLeft} data-film-layer="menu-leaf-left" aria-hidden="true" />
      <span className={styles.menuLeafRight} data-film-layer="menu-leaf-right" aria-hidden="true" />
      <div className={styles.sectionWrap}>
        <header className={styles.menuHeader} data-film-layer="menu-heading">
          <div>
            <span className={styles.eyebrow}>Complete Digital Menu</span>
            <h2 id="digital-menu-title">Eight house preparations.</h2>
          </div>
          <p className={styles.menuNote}>
            Crafted around fresh-squeezed lemon, brewed leaf teas and chilled young green coconut.
            Confirmed café pricing and seasonal quantities are finalised in store.
          </p>
        </header>
        <div className={styles.menuHeaderRule} data-film-layer="menu-rule" aria-hidden="true" />

        <div className={styles.menuCategories} data-film-layer="menu-list">
          {menuCategories.map((category) => (
            <div key={category.id} className={styles.categoryBlock}>
              <div className={styles.categoryHead}>
                <h3>{category.title}</h3>
                <p>{category.subtitle}</p>
              </div>
              <ol className={styles.menuList}>
                {category.items.map((drink) => {
                  const num = String(fullCatalog.findIndex((item) => item.id === drink.id) + 1).padStart(2, "0");
                  return (
                    <li key={drink.id} className={styles.menuRow}>
                      <span className={styles.rowNum}>{num}</span>
                      <Image
                        className={styles.rowThumb}
                        src={`/beverages/${drink.id}-thumb.webp`}
                        width={64}
                        height={64}
                        alt=""
                        unoptimized
                      />
                      <div className={styles.rowMain}>
                        <h4>{drink.name}</h4>
                        <p className={styles.rowLead}>{drink.lead}</p>
                        <p className={styles.rowCopy}>{drink.copy}</p>
                      </div>
                      <dl className={styles.rowMeta}>
                        <div>
                          <dt>Ingredients</dt>
                          <dd>{drink.ingredients}</dd>
                        </div>
                        <div>
                          <dt>Profile</dt>
                          <dd>{drink.flavour}</dd>
                        </div>
                        <div>
                          <dt>Served</dt>
                          <dd>{drink.serving}</dd>
                        </div>
                      </dl>
                      <button
                        type="button"
                        className={styles.rowAction}
                        onClick={() => scrollToDrink(drink)}
                        aria-label={`View ${drink.name} in showcase`}
                      >
                        Showcase →
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
