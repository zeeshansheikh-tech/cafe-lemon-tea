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
  { start: 31, end: 41, side: "left", title: "Fresh lemon", copy: "A fresh squeeze releases the juice held in each citrus segment." },
  { start: 41, end: 53, side: "right", title: "Brewed tea", copy: "Golden tea meets the lemon juice in a warm amber swirl." },
  { start: 60, end: 68, side: "left", title: "Lemon slices", copy: "Thin wheels of lemon slip beneath the surface." },
  { start: 68, end: 76, side: "right", title: "Fresh mint", copy: "Tender leaves settle on the tea, releasing their gentle aroma." },
] as const;

export const beverages = [
  "Classic Lemon Tea", "Green Lemon Tea", "Masala Lemon Tea", "Ginger Lemon Tea",
  "Honey Lemon Tea", "Ice Lemon Tea", "Special Lemon Tea", "Fresh Coconut Water",
] as const;
