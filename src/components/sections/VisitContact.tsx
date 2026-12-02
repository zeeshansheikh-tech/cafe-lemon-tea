import styles from "./sections.module.css";

type VenueField = {
  readonly label: string;
  readonly value: string;
  readonly note: string;
};

// Kept data-driven so verified location, contact and future expansion details can plug in cleanly.
const venueDetails: readonly VenueField[] = [
  {
    label: "Café location",
    value: "Address pending confirmation",
    note: "Verified street address and neighbourhood details will be published prior to opening.",
  },
  {
    label: "Opening hours",
    value: "Schedule pending confirmation",
    note: "Daily service hours will be confirmed with the café team.",
  },
  {
    label: "Direct contact",
    value: "Phone & café email to be confirmed",
    note: "Official telephone and enquiry links will appear here once active.",
  },
  {
    label: "Directions & socials",
    value: "Map pin & social links pending",
    note: "Verified map directions and official social accounts will be connected at launch.",
  },
];

export function VisitContact() {
  return (
    <section id="visit-us" className={styles.visitSection} aria-labelledby="visit-us-title">
      <svg className={styles.sectionCurveTop} viewBox="0 0 1440 76" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H1440V24C1020 70 420 66 0 22V0Z" fill="#1c2f19" />
      </svg>
      <svg className={styles.visitMapLines} data-film-layer="visit-map-lines" viewBox="0 0 1440 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M-40 160Q320 90 680 210T1480 140M-40 310Q410 240 840 340T1480 280M240 -20V500M760 -20V500M1180 -20V500" stroke="currentColor" strokeWidth="1" fill="none" />
        <circle cx="760" cy="222" r="96" stroke="currentColor" strokeWidth="0.9" strokeDasharray="4 6" fill="none" />
      </svg>
      <div className={styles.sectionWrap}>
        <div className={styles.visitHeader} data-film-layer="visit-heading">
          <div>
            <span className={styles.eyebrow}>Visit Us & Contact</span>
            <h2 id="visit-us-title">Find the café.</h2>
          </div>
          <p className={styles.visitNotice}>
            Client demonstration layout. Verified venue address, opening hours, contact channels
            and directions will be inserted upon final confirmation.
          </p>
        </div>

        <dl className={styles.visitGrid} data-film-layer="visit-grid">
          {venueDetails.map((item) => (
            <div key={item.label} className={styles.visitItem}>
              <dt>{item.label}</dt>
              <dd className={styles.visitValue}>{item.value}</dd>
              <dd className={styles.visitSub}>{item.note}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
