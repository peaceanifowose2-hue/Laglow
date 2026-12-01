export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  price: number | null;
  sale_price: number | null;
  category_id: string | null;
  ingredients: string;
  intended_use: string;
  directions: string;
  skin_types: string[];
  warnings: string;
  stock: number;
  featured: boolean;
  bestseller: boolean;
  published: boolean;
  details_verified: boolean;
  created_at: string;
  product_images?: { url: string; alt: string; position: number }[];
};
export type Settings = {
  name: string;
  description: string;
  phone: string;
  whatsapp: string;
  address: string;
  hours: string;
  opay_name: string;
  opay_number: string;
  payment_confirmed: boolean;
  payment_instructions: string;
  delivery_info: string;
  return_policy: string;
  social_links: string;
  announcement: string;
  hero_title: string;
  hero_description: string;
  hero_image: string;
  ai_enabled: boolean;
  ai_greeting: string;
  handoff_message: string;
  recommendation_enabled: boolean;
  review_rating: number;
  review_count: number;
  [key: string]: unknown;
};
export type Row = { id: string; [key: string]: any };
export type StoreData = {
  products: Product[];
  categories: Row[];
  articles: Row[];
  reviews: Row[];
  collections: Row[];
  banners: Row[];
  delivery_zones: Row[];
  settings: Settings;
  connected: boolean;
  aiAvailable: boolean;
};
export const money = (v: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(v);
export const statuses = [
  "Awaiting Payment",
  "Payment Submitted",
  "Payment Under Review",
  "Payment Verified",
  "Processing",
  "Ready for Dispatch",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;
export const defaults: Settings = {
  name: "Laglow Skincare",
  description:
    "Skincare and thoughtful guidance, from our home in Lagos to your everyday routine.",
  phone: "0909 726 2822",
  whatsapp: "2349097262822",
  address:
    "VIP Pavilion, Diamond Estate, Road 3, LASU Road, Idimu, Lagos 100276, Nigeria.",
  hours: "Opens at 8:00 AM. Contact us to confirm today’s closing time.",
  opay_name: "Anifowose Peace Akindele",
  opay_number: "8109615982",
  payment_confirmed: true,
  payment_instructions:
    "Transfer the exact order total to the OPay account shown. Include your order reference in the transfer narration. Upload your receipt for manual verification. Never share your PIN or OTP.",
  delivery_info:
    "Contact us to confirm delivery availability and charges for your location.",
  return_policy:
    "Please contact us to confirm return eligibility before purchasing. Your statutory consumer rights are unaffected.",
  social_links: "",
  announcement: "A little care. A little glow. A little more you.",
  hero_title: "Healthy Skin. Beautiful Confidence.",
  hero_description:
    "Discover skincare products and guidance designed to help you make informed choices for your skin.",
  hero_image: "/images/IMG_7303.webp",
  ai_enabled: true,
  ai_greeting:
    "Hello! Welcome to Laglow Skincare. What would you like help with today?",
  handoff_message:
    "Hello Laglow Skincare, I would like help from a human beauty consultant.",
  recommendation_enabled: true,
  review_rating: 5,
  review_count: 1,
};
export const imageReviews = [
  [
    "IMG_7300",
    "Laglow collection",
    "Labelled cleanser, face cream and packaged bar. Confirm individual product details.",
  ],
  [
    "IMG_7301",
    "Unidentified jar",
    "Owner identification required. Not approved for publication.",
  ],
  [
    "IMG_7299",
    "Third-party labelled bottles",
    "Confirm ownership, resale rights and product identity.",
  ],
  [
    "IMG_7302",
    "Body milk promotional photo",
    "Review label claims. Skin imagery is not evidence of results.",
  ],
  [
    "IMG_7303",
    "Laglow face collection",
    "Confirm product names, prices, ingredients and directions.",
  ],
  [
    "IMG_7304",
    "Laglow jar photograph",
    "Confirm product details; no efficacy or organic certification approved.",
  ],
  [
    "IMG_7305",
    "Promotional comparison",
    "Unpublished: consent and substantiation required.",
  ],
  [
    "IMG_7306",
    "Hand comparison",
    "Unpublished: consent and substantiation required.",
  ],
];
