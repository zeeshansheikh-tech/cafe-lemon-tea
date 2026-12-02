import Image from "next/image";
import styles from "./sections.module.css";

const footerLinks = [
  { href: "#home", label: "Home" },
  { href: "#beverage-menu", label: "Lemon Teas" },
  { href: "#coconut-experience", label: "Coconut Water" },
  { href: "#digital-menu", label: "Menu" },
  { href: "#offers", label: "Offers" },
  { href: "#franchise", label: "Franchise" },
  { href: "#our-story", label: "Our Story" },
  { href: "#cafe-experience", label: "Café Experience" },
  { href: "#visit-us", label: "Visit Us" },
] as const;

export function SiteFooter() {
  return (
    <footer id="site-footer" className={styles.footer} data-dark-surface="true" aria-label="Site footer">
      <svg className={styles.footerWave} viewBox="0 0 1440 72" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H1440V22C1060 64 420 58 0 16V0Z" fill="#f5e8d2" />
      </svg>
      <span data-film-layer="footer-leaf-left" className={styles.footerLeafLeft} aria-hidden="true" />
      <span data-film-layer="footer-leaf" className={styles.footerLeaf} aria-hidden="true" />
      <div className={styles.sectionWrap}>
        <div className={styles.footerTop} data-film-layer="footer-type">
          <div className={styles.footerBrand}>
            <a href="#home" className={styles.footerLogo} aria-label="Cafe Lemon Tea home">
              <Image src="/hero/brand.webp" width={48} height={48} alt="" unoptimized />
              <span>Cafe Lemon Tea</span>
            </a>
            <p className={styles.footerTagline}>Health is wealth.</p>
          </div>

          <nav className={styles.footerNav} aria-label="Footer navigation">
            {footerLinks.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>

          <a href="#home" className={styles.backToTop}>
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>

        <div className={styles.footerBottom}>
          <p>© 2026 Cafe Lemon Tea. Client presentation demo.</p>
          <p>Official social links pending client confirmation.</p>
        </div>
      </div>
    </footer>
  );
}
