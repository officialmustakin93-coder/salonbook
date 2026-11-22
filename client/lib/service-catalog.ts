export const serviceCategories = [
  { id: "hair", name: "Hair" },
  { id: "nail", name: "Nail" },
  { id: "skin", name: "Skin" },
] as const;

export type ServiceCategoryId = (typeof serviceCategories)[number]["id"];

export const serviceCatalog = [
  {
    id: "haircut",
    category: "hair",
    name: "Haircut",
    description: "A tailored cut with a polished, easy-to-wear finish.",
    price: "৳ 1,200",
    image:
      "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Stylist creating a polished haircut",
  },
  {
    id: "hair-styling",
    category: "hair",
    name: "Hair Styling",
    description: "A beautiful blowout and finishing touches for any occasion.",
    price: "৳ 900",
    image:
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Hair stylist finishing a client's style",
  },
  {
    id: "beard-trim",
    category: "hair",
    name: "Beard Trim",
    description: "Clean lines and a considered shape, finished with care.",
    price: "৳ 650",
    image:
      "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Barber preparing a beard trim",
  },
  {
    id: "hair-color",
    category: "hair",
    name: "Hair Color",
    description: "A consultation-led color service for a luminous finish.",
    price: "৳ 3,500",
    image:
      "https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Hair color service in a salon",
  },
  {
    id: "hair-treatment",
    category: "hair",
    name: "Hair Treatment",
    description: "A nourishing ritual that restores softness and shine.",
    price: "৳ 1,800",
    image:
      "https://images.unsplash.com/photo-1633681926022-84c23e8cb3fd?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Hair treatment at a salon",
  },
  {
    id: "manicure",
    category: "nail",
    name: "Manicure",
    description: "Thoughtful nail and hand care with a beautifully neat finish.",
    price: "৳ 800",
    image:
      "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Manicure and nail care",
  },
  {
    id: "pedicure",
    category: "nail",
    name: "Pedicure",
    description: "A restorative foot-care ritual with a smooth, polished finish.",
    price: "৳ 1,200",
    image:
      "https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Pedicure treatment in a beauty studio",
  },
  {
    id: "nail-art",
    category: "nail",
    name: "Nail Art",
    description: "Personalized details and delicate designs for your nails.",
    price: "৳ 500",
    image:
      "https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Nail art and polish detail",
  },
  {
    id: "gel-polish",
    category: "nail",
    name: "Gel Polish",
    description: "A glossy, long-wearing color with an immaculate finish.",
    price: "৳ 1,500",
    image:
      "https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Glossy gel polish manicure",
  },
  {
    id: "nail-extension",
    category: "nail",
    name: "Nail Extension",
    description: "Beautifully shaped extensions tailored to your preferred look.",
    price: "৳ 2,500",
    image:
      "https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Nail extensions with a polished finish",
  },
  {
    id: "facial",
    category: "skin",
    name: "Facial",
    description: "A restorative facial to leave your skin feeling renewed.",
    price: "৳ 1,800",
    image:
      "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Relaxing facial treatment",
  },
  {
    id: "deep-cleansing",
    category: "skin",
    name: "Deep Cleansing",
    description: "A thorough cleanse to refresh and rebalance your skin.",
    price: "৳ 2,000",
    image:
      "https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Deep cleansing skin treatment",
  },
  {
    id: "skin-treatment",
    category: "skin",
    name: "Skin Treatment",
    description: "A considered treatment tailored to your skin's needs.",
    price: "৳ 2,500",
    image:
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Professional skin treatment",
  },
  {
    id: "face-cleanup",
    category: "skin",
    name: "Face Cleanup",
    description: "A gentle refresh for a clean, comfortable complexion.",
    price: "৳ 1,200",
    image:
      "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Gentle face cleanup",
  },
  {
    id: "skin-hydration",
    category: "skin",
    name: "Skin Hydration",
    description: "A moisture-focused ritual for a soft, supple glow.",
    price: "৳ 2,200",
    image:
      "https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Hydrating facial skin ritual",
  },
] satisfies {
  id: string;
  category: ServiceCategoryId;
  name: string;
  description: string;
  price: string;
  image: string;
  imageAlt: string;
}[];
