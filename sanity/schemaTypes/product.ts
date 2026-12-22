// sanity/schemaTypes/product.ts
export const productSchema = {
  name: "product",
  title: "Product",
  type: "document",
  fields: [
    { name: "title", type: "string", validation: (r: any) => r.required() },
    { name: "category", type: "string", validation: (r: any) => r.required() },
    { name: "dimensions", type: "string" },
    { name: "price", type: "string" },
    { name: "featured", type: "boolean", initialValue: false },
    {
      name: "image",
      type: "image",
      options: { hotspot: true },
      validation: (r: any) => r.required(),
    },
  ],
};