import { createClient } from "next-sanity";

export const sanity = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2025-01-01",
  useCdn: true,
});

export interface Product {
  _id: string;
  title: string;
  category: string;
  dimensions?: string;
  price?: string;
  imageUrl: string;
  featured?: boolean;
}

const PRODUCTS_QUERY = /* groq */ `
  *[_type == "product"] | order(_createdAt desc) {
    _id,
    title,
    category,
    dimensions,
    price,
    featured,
    "imageUrl": image.asset->url
  }
`;

export async function getProducts(): Promise<Product[]> {
  return sanity.fetch(PRODUCTS_QUERY, {}, { next: { revalidate: 60 } });
}