"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./navigation.module.css";

const destinations = [
  ["home", "Home"], ["beverage-menu", "Lemon teas"], ["coconut-experience", "Coconut water"],
  ["digital-menu", "Digital menu"], ["offers", "Offers"], ["franchise", "Franchise"],
  ["our-story", "Our Story"], ["cafe-experience", "Café Experience"], ["visit-us", "Visit Us"],
] as const;

export function SiteNavigation({ paused, togglePause, ambient, toggleAmbient }: {
  paused: boolean; togglePause: () => void; ambient: boolean; toggleAmbient: () => void;
}) {
  const [active, setActive] = useState("home");
  const [overDark, setOverDark] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [reduced, setReduced] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduced(media.matches);
    syncMotion();
    media.addEventListener("change", syncMotion);

    const points = [...destinations.map(([id]) => document.getElementById(id)!), document.querySelector("footer[aria-label='Site footer']")!];
    const darkBandSelector = "[data-dark-surface='true']";
    let offsets: number[] = [];

    const update = () => {
      let index = offsets.length - 1;
      while (index > 0 && offsets[index] > scrollY + 68) index--;
      const sec = index === destinations.length ? "footer" : destinations[index]?.[0] ?? "home";
      setActive(sec);
      setScrolled(scrollY > 44);

      const darkZones = document.querySelectorAll<HTMLElement>(darkBandSelector);
      let darkHit = false;
      for (const el of darkZones) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 42 && rect.bottom >= 14) {
          darkHit = true;
          break;
        }
      }
      setOverDark(darkHit);
    };

    const measure = () => {
      offsets = points.map((el) => el.getBoundingClientRect().top + scrollY);
      update();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    measure();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      removeEventListener("scroll", update);
      removeEventListener("resize", measure);
      media.removeEventListener("change", syncMotion);
    };
  }, []);

  return (
    <header
      className={styles.header}
      data-section={active}
      data-scrolled={scrolled}
      data-over-dark={overDark}
      aria-label="Site navigation"
    >
      <a className={styles.brand} href="#home">
        <Image src="/hero/brand.webp" alt="" width={44} height={44} unoptimized />
        <span>Cafe Lemon Tea</span>
      </a>
      <nav className={styles.desktopNav} aria-label="Section navigation">
        <ul className={styles.desktopList}>
          {destinations.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={active === id ? "location" : undefined}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <button
        ref={toggleRef}
        className={styles.toggle}
        popoverTarget="site-menu"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
      >
        <i aria-hidden="true" />
        <span>Menu</span>
      </button>
      <nav
        id="site-menu"
        ref={panel}
        popover="auto"
        className={styles.panel}
        aria-label="Primary navigation"
        onToggle={(e) => {
          const shown = e.currentTarget.matches(":popover-open");
          setOpen(shown);
          if (shown) {
            wasOpenRef.current = true;
            panel.current?.querySelector<HTMLAnchorElement>("a")?.focus({ preventScroll: true });
          } else if (wasOpenRef.current) {
            wasOpenRef.current = false;
            toggleRef.current?.focus({ preventScroll: true });
          }
        }}
      >
        {destinations.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={active === id ? "location" : undefined}
            onClick={() => {
              wasOpenRef.current = false;
              panel.current?.hidePopover();
            }}
          >
            {label}
          </a>
        ))}
        <div className={styles.preferences}>
          <button type="button" onClick={togglePause} aria-pressed={paused || reduced} disabled={reduced}>
            {reduced ? "Manual tea selection" : paused ? "Resume automatic switching" : "Pause automatic switching"}
          </button>
          <button type="button" onClick={toggleAmbient} aria-pressed={ambient || reduced} disabled={reduced}>
            {ambient || reduced ? "Resume ambient motion" : "Pause ambient motion"}
          </button>
        </div>
      </nav>
    </header>
  );
}
