export type Field = {
  key: string;
  label: string;
  type?:
    | "text"
    | "textarea"
    | "number"
    | "boolean"
    | "image"
    | "array"
    | "uuid"
    | "select";
  options?: string[];
  required?: boolean;
};
export const resources: Record<
  string,
  { title: string; fields: Field[]; readonly?: boolean }
> = {
  products: {
    title: "Products",
    fields: [
      { key: "name", label: "Product name", required: true },
      { key: "slug", label: "URL slug", required: true },
      { key: "description", label: "Verified description", type: "textarea" },
      { key: "image", label: "Main photograph", type: "image" },
      { key: "price", label: "Price (NGN)", type: "number" },
      { key: "sale_price", label: "Discounted price (NGN)", type: "number" },
      { key: "category_id", label: "Category", type: "uuid" },
      { key: "ingredients", label: "Verified ingredients", type: "textarea" },
      { key: "intended_use", label: "Intended use", type: "textarea" },
      { key: "directions", label: "Verified directions", type: "textarea" },
      {
        key: "skin_types",
        label: "Verified skin types (comma-separated)",
        type: "array",
      },
      { key: "warnings", label: "Warnings", type: "textarea" },
      { key: "stock", label: "Stock quantity", type: "number" },
      { key: "featured", label: "Featured", type: "boolean" },
      {
        key: "bestseller",
        label: "Bestseller (only if supported)",
        type: "boolean",
      },
      {
        key: "details_verified",
        label: "I have verified these product details",
        type: "boolean",
      },
      { key: "published", label: "Publish product", type: "boolean" },
    ],
  },
  categories: {
    title: "Categories",
    fields: [
      { key: "name", label: "Name", required: true },
      { key: "slug", label: "Slug", required: true },
      { key: "description", label: "Description", type: "textarea" },
      { key: "image", label: "Photograph", type: "image" },
      { key: "published", label: "Published", type: "boolean" },
    ],
  },
  product_images: {
    title: "Product galleries",
    fields: [
      { key: "product_id", label: "Product", type: "uuid", required: true },
      { key: "url", label: "Photograph", type: "image", required: true },
      { key: "alt", label: "Image description" },
      { key: "position", label: "Position (lowest first)", type: "number" },
    ],
  },
  image_reviews: {
    title: "Image review",
    fields: [
      { key: "url", label: "Photograph", type: "image", required: true },
      { key: "label", label: "Label", required: true },
      { key: "notes", label: "Review notes", type: "textarea" },
      {
        key: "approved",
        label: "Reviewed / approved for intended use",
        type: "boolean",
      },
    ],
  },
  delivery_zones: {
    title: "Delivery",
    fields: [
      { key: "name", label: "Zone name", required: true },
      { key: "state", label: "State", required: true },
      {
        key: "fee",
        label: "Delivery fee (NGN)",
        type: "number",
        required: true,
      },
      { key: "active", label: "Active", type: "boolean" },
    ],
  },
  collections: {
    title: "Collections",
    fields: [
      { key: "name", label: "Name", required: true },
      { key: "slug", label: "Slug", required: true },
      { key: "description", label: "Description", type: "textarea" },
      { key: "image", label: "Photograph", type: "image" },
      {
        key: "product_ids",
        label: "Product UUIDs (comma-separated)",
        type: "array",
      },
      { key: "published", label: "Published", type: "boolean" },
    ],
  },
  articles: {
    title: "Beauty Journal",
    fields: [
      { key: "title", label: "Title", required: true },
      { key: "slug", label: "Slug", required: true },
      { key: "excerpt", label: "Excerpt", type: "textarea" },
      {
        key: "body",
        label: "Article (plain text)",
        type: "textarea",
        required: true,
      },
      { key: "image", label: "Photograph", type: "image" },
      { key: "published", label: "Published", type: "boolean" },
    ],
  },
  reviews: {
    title: "Customer reviews",
    fields: [
      { key: "name", label: "Customer name (with permission)", required: true },
      { key: "rating", label: "Rating (1–5)", type: "number", required: true },
      {
        key: "body",
        label: "Genuine review",
        type: "textarea",
        required: true,
      },
      { key: "source", label: "Review source / verification note" },
      {
        key: "approved",
        label: "Verified genuine and approved",
        type: "boolean",
      },
    ],
  },
  faqs: {
    title: "FAQs",
    fields: [
      { key: "question", label: "Question", required: true },
      {
        key: "answer",
        label: "Verified answer",
        type: "textarea",
        required: true,
      },
      {
        key: "published",
        label: "Published for AI and customers",
        type: "boolean",
      },
    ],
  },
  ai_knowledge: {
    title: "AI knowledge",
    fields: [
      { key: "title", label: "Topic", required: true },
      {
        key: "body",
        label: "Verified information",
        type: "textarea",
        required: true,
      },
      { key: "published", label: "Available to AI", type: "boolean" },
    ],
  },
  banners: {
    title: "Homepage banners",
    fields: [
      { key: "title", label: "Title", required: true },
      { key: "body", label: "Body", type: "textarea" },
      { key: "image", label: "Image", type: "image" },
      { key: "href", label: "Internal destination (e.g. /shop)" },
      { key: "published", label: "Published", type: "boolean" },
    ],
  },
  business_settings: {
    title: "Business settings",
    fields: [
      { key: "name", label: "Business name", required: true },
      { key: "description", label: "Description", type: "textarea" },
      { key: "phone", label: "Telephone" },
      { key: "whatsapp", label: "WhatsApp (international digits)" },
      { key: "address", label: "Business address", type: "textarea" },
      { key: "hours", label: "Opening hours" },
      {
        key: "review_rating",
        label: "Confirmed Google profile rating (0–5)",
        type: "number",
      },
      {
        key: "review_count",
        label: "Confirmed Google review count",
        type: "number",
      },
      {
        key: "social_links",
        label: "Social links (one HTTPS URL per line)",
        type: "textarea",
      },
      { key: "announcement", label: "Header announcement" },
      { key: "hero_title", label: "Homepage headline" },
      {
        key: "hero_description",
        label: "Homepage description",
        type: "textarea",
      },
      { key: "hero_image", label: "Homepage hero photograph", type: "image" },
      { key: "opay_name", label: "OPay account name" },
      { key: "opay_number", label: "OPay account number" },
      {
        key: "payment_confirmed",
        label: "Payment account verified by owner",
        type: "boolean",
      },
      {
        key: "payment_instructions",
        label: "Payment instructions",
        type: "textarea",
      },
      { key: "delivery_info", label: "Delivery information", type: "textarea" },
      { key: "return_policy", label: "Return policy", type: "textarea" },
      { key: "ai_enabled", label: "Enable AI consultant", type: "boolean" },
      {
        key: "recommendation_enabled",
        label: "Enable verified catalogue recommendations",
        type: "boolean",
      },
      { key: "ai_greeting", label: "AI greeting", type: "textarea" },
      {
        key: "handoff_message",
        label: "WhatsApp handoff message",
        type: "textarea",
      },
    ],
  },
  contact_messages: { title: "Contact inbox", fields: [], readonly: true },
  newsletter_subscribers: { title: "Newsletter", fields: [], readonly: true },
};
