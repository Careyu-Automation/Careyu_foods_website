export type StoreImage = { src: string; alt: string };

export type StoreVariant = {
  id: string;
  sku: string;
  ean: string | null;
  name: string;
  pricePaise: number | null;
  mrpPaise: number | null;
  weightGrams: number;
  packSize: number;
  pouchGrams: number;
  kcal: number | null;
  fatTimes10: number | null;
  sugarsTimes10: number | null;
  sodiumMg: number | null;
};

export type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  brandSlug: string;
  brandName: string;
  description: string;
  story: string;
  flavour: string;
  taste: string;
  halal: boolean;
  bestseller: boolean;
  enquiryOnly: boolean;
  ingredients: string;
  allergens: string;
  manufacturer: string;
  importer: string;
  images: StoreImage[];
  variant: StoreVariant;
};

export type StoreReview = {
  id: string;
  author: string;
  rating: number;
  title: string | null;
  body: string;
  helpful: number;
  createdAt: string;
  photos: string[];
};

export type ProductQuery = {
  taste?: string;
  size?: string;
  maxPrice?: number;
  minPrice?: number;
  sort?: "featured" | "price-asc" | "price-desc" | "name";
  offset?: number;
  limit?: number;
  q?: string;
  brand?: string;
  purchasableOnly?: boolean;
};
