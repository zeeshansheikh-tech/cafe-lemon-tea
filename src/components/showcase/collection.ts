export type Beverage = {
  readonly id: string;
  readonly word: string;
  readonly name: string;
  readonly lead: string;
  readonly copy: string;
  readonly ingredients: string;
  readonly flavour: string;
  readonly serving: string;
  readonly background: string;
  readonly ink: string;
  readonly detail: string;
  readonly second: string;
  readonly category: "lemon-tea" | "coconut-water";
};

export const teaCollection: readonly Beverage[] = [
  {
    id: "classic",
    word: "Classic",
    name: "Classic Lemon Tea",
    lead: "The original squeeze.",
    copy: "Bright lemon cuts through a warm amber brew. A little mint finishes the cup.",
    ingredients: "Black tea, lemon, mint",
    flavour: "Bright citrus · mellow tea",
    serving: "Hot, in a glass teacup",
    background: "#f4dfa1",
    ink: "#333c21",
    detail: "lemon wheel",
    second: "green",
    category: "lemon-tea",
  },
  {
    id: "green",
    word: "Green",
    name: "Green Lemon Tea",
    lead: "A lighter leaf.",
    copy: "A pale infusion of green tea with the fragrance of fresh lemon peel.",
    ingredients: "Green tea, lemon",
    flavour: "Grassy · delicate citrus",
    serving: "Warm, in a tea bowl",
    background: "#c6d6aa",
    ink: "#263d2c",
    detail: "tea shoot",
    second: "classic",
    category: "lemon-tea",
  },
  {
    id: "masala",
    word: "Masala",
    name: "Masala Lemon Tea",
    lead: "Spice in the steam.",
    copy: "Dark tea and warming whole spices meet the sharp edge of lemon.",
    ingredients: "Black tea, lemon, cinnamon, star anise",
    flavour: "Warm spice · brisk citrus",
    serving: "Hot, in a fluted glass",
    background: "#d4a37f",
    ink: "#46291c",
    detail: "star anise",
    second: "special",
    category: "lemon-tea",
  },
  {
    id: "ginger",
    word: "Ginger",
    name: "Ginger Lemon Tea",
    lead: "Warmth at the finish.",
    copy: "Slices of fresh ginger give golden lemon tea a clean, peppery finish.",
    ingredients: "Black tea, ginger, lemon",
    flavour: "Peppery · zesty",
    serving: "Hot, in a double-wall mug",
    background: "#e5ceb4",
    ink: "#443522",
    detail: "ginger slices",
    second: "classic",
    category: "lemon-tea",
  },
  {
    id: "honey",
    word: "Honey",
    name: "Honey Lemon Tea",
    lead: "A thread of gold.",
    copy: "Floral honey softens the tartness of lemon in a rounded amber cup.",
    ingredients: "Black tea, honey, lemon",
    flavour: "Floral · gently sweet",
    serving: "Warm, in a rounded glass",
    background: "#edc477",
    ink: "#473019",
    detail: "honeycomb",
    second: "special",
    category: "lemon-tea",
  },
  {
    id: "ice",
    word: "Ice",
    name: "Ice Lemon Tea",
    lead: "Citrus over ice.",
    copy: "Cold amber tea, clear ice and a fresh lemon wheel in a tall glass.",
    ingredients: "Black tea, ice, lemon",
    flavour: "Brisk · crisp citrus",
    serving: "Chilled, over ice",
    background: "#c5e1e5",
    ink: "#203b43",
    detail: "ice cube",
    second: "classic",
    category: "lemon-tea",
  },
  {
    id: "special",
    word: "Special",
    name: "Special Lemon Tea",
    lead: "The signature pour.",
    copy: "Deep amber tea catches the light beneath a fragrant twist of lemon peel.",
    ingredients: "Black tea, lemon, citrus peel",
    flavour: "Full-bodied · aromatic",
    serving: "In a cut-crystal coupe",
    background: "#F1E2C4",
    ink: "#243D20",
    detail: "citrus twist",
    second: "classic",
    category: "lemon-tea",
  },
];

export const coconutDrink: Beverage = {
  id: "coconut",
  word: "Coconut",
  name: "Fresh Coconut Water",
  lead: "Fresh from nature.",
  copy: "Light, delicate and refreshingly tropical — clear coconut water served chilled from a young green coconut.",
  ingredients: "Young green coconut water",
  flavour: "Light · naturally sweet",
  serving: "Chilled, straight from the shell",
  background: "#b8ccb1",
  ink: "#243d20",
  detail: "coconut flesh",
  second: "coconut",
  category: "coconut-water",
};

export const menuCategories = [
  {
    id: "lemon-tea",
    title: "Lemon Tea Collection",
    subtitle: "Seven small-batch citrus tea preparations.",
    items: teaCollection,
  },
  {
    id: "coconut-water",
    title: "Coconut Water",
    subtitle: "Served chilled straight from a young green coconut.",
    items: [coconutDrink],
  },
] as const;

export const fullCatalog: readonly Beverage[] = [...teaCollection, coconutDrink];

export function productArt(id: string, mobile: boolean) {
  return `/beverages/${id}${mobile ? "-mobile" : ""}.webp`;
}
