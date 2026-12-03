export type CafeLocation = {
  readonly id: string;
  readonly city: string;
  readonly badge: string;
  readonly addressLine1: string;
  readonly addressLine2: string;
  readonly days: string;
  readonly hours: string;
};

/**
 * Sample café & franchise locations aligned with the approved client design reference.
 * Centralized for direct replacement once final outlet addresses and service hours are
 * confirmed by the client.
 */
export const SAMPLE_CAFE_LOCATIONS: readonly CafeLocation[] = [
  {
    id: "indore",
    city: "Indore",
    badge: "Franchise Outlet",
    addressLine1: "Vijay Nagar, Near C21 Mall,",
    addressLine2: "Indore – 452010 (M.P.)",
    days: "Mon – Sun",
    hours: "8:00 AM – 11:00 PM",
  },
  {
    id: "ujjain",
    city: "Ujjain",
    badge: "Franchise Outlet",
    addressLine1: "Freeganj, Near Tower Chowk,",
    addressLine2: "Ujjain – 456010 (M.P.)",
    days: "Mon – Sun",
    hours: "8:00 AM – 11:00 PM",
  },
  {
    id: "dewas",
    city: "Dewas",
    badge: "Franchise Outlet",
    addressLine1: "Ujjain Road, Near Bima Hospital,",
    addressLine2: "Dewas – 455001 (M.P.)",
    days: "Mon – Sun",
    hours: "8:00 AM – 11:00 PM",
  },
  {
    id: "bhopal",
    city: "Bhopal",
    badge: "Franchise Outlet",
    addressLine1: "Arera Colony, Near 10 No. Market,",
    addressLine2: "Bhopal – 462016 (M.P.)",
    days: "Mon – Sun",
    hours: "8:00 AM – 11:00 PM",
  },
];

export const VISIT_SAMPLE_LABEL = "Sample locations";

export type SocialChannelId =
  | "instagram"
  | "youtube"
  | "facebook"
  | "linkedin"
  | "whatsapp";

export type SocialChannelItem = {
  readonly id: SocialChannelId;
  readonly label: string;
};

export const FOOTER_SOCIAL_CHANNELS: readonly SocialChannelItem[] = [
  { id: "instagram", label: "Instagram" },
  { id: "youtube", label: "YouTube" },
  { id: "facebook", label: "Facebook" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "whatsapp", label: "WhatsApp" },
];
