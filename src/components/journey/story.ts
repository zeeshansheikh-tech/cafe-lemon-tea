export const scenes = [
  { start: 0, title: "Opening hero" },
  { start: 8, title: "Clear the stage" },
  { start: 15, title: "Lemon falls" },
  { start: 23, title: "Lemon splits" },
  { start: 31, title: "Juice extraction" },
  { start: 41, title: "Golden tea pour" },
  { start: 53, title: "Perfect blend" },
  { start: 60, title: "Lemon slices" },
  { start: 68, title: "Fresh mint" },
  { start: 76, title: "Finishing touch" },
  { start: 83, title: "Cinematic transformation" },
  { start: 92, title: "Signature reveal" },
] as const;

export const ingredients = [
  { start: 31, end: 41, side: "left", title: "Fresh Lemon", heading: "A burst of freshness.", copy: "A squeeze of ripe lemon brings bright citrus flavour to the cup." },
  { start: 41, end: 53, side: "right", title: "Brewed Tea", heading: "Rich in flavour.", copy: "Freshly brewed tea carries a deep aroma as it meets the lemon juice." },
  { start: 60, end: 68, side: "left", title: "Lemon Slices", heading: "A little extra zest.", copy: "Thin wheels of lemon release fragrant oils from the peel." },
  { start: 68, end: 76, side: "right", title: "Fresh Mint", heading: "Naturally refreshing.", copy: "Tender mint leaves lend a cooling aroma and a crisp botanical finish." },
] as const;

export const beverages = [
  "Classic Lemon Tea", "Green Lemon Tea", "Masala Lemon Tea", "Ginger Lemon Tea",
  "Honey Lemon Tea", "Ice Lemon Tea", "Special Lemon Tea", "Fresh Coconut Water",
] as const;
