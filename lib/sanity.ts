// lib/sanity.ts
import { createClient } from "next-sanity";

export interface Product {
  _id: string;
  title: string;
  category: string;
  price?: string;
  dimensions?: string;
  featured?: boolean;
  imageUrl: string;
}

export const sanityClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2025-01-01",
  useCdn: false,
});

const PRODUCT_PROJECTION = `{
  _id,
  title,
  category,
  price,
  dimensions,
  featured,
  "imageUrl": image.asset->url
}`;

export async function getProducts(): Promise<Product[]> {
  return sanityClient.fetch(
    `*[_type == "product" && !(_id in path("drafts.**"))] | order(_createdAt desc) ${PRODUCT_PROJECTION}`,
    {},
    { cache: "no-store" }
  );
}

export async function getFeaturedProducts(): Promise<Product[]> {
  return sanityClient.fetch(
    `*[_type == "product" && featured == true && !(_id in path("drafts.**"))] | order(_createdAt desc) ${PRODUCT_PROJECTION}`,
    {},
    { cache: "no-store" }
  );
}