"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "next-sanity";

const writeClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2025-01-01",
  token: process.env.SANITY_API_WRITE_TOKEN!,
  useCdn: false,
});

export async function addProductAction(formData: FormData) {
  const passcode = formData.get("passcode")?.toString() ?? "";
  if (passcode !== process.env.STUDIO_PASSCODE) {
    return { error: "Invalid studio passcode." };
  }

  const title = formData.get("title")?.toString().trim();
  const category = formData.get("category")?.toString().trim();
  const price = formData.get("price")?.toString().trim() || undefined;
  const dimensions = formData.get("dimensions")?.toString().trim() || undefined;
  const featured = formData.get("featured") === "on";
  const imageFile = formData.get("image") as File | null;

  if (!title || !category || !imageFile || imageFile.size === 0) {
    return { error: "Title, category, and an image are required." };
  }

  try {
    // 1. Upload image asset to Sanity
    const imageAsset = await writeClient.assets.upload("image", imageFile, {
      filename: imageFile.name,
    });

    // 2. Create & publish the product document
    await writeClient.create({
      _type: "product",
      title,
      category,
      price,
      dimensions,
      featured,
      image: {
        _type: "image",
        asset: {
          _type: "reference",
          _ref: imageAsset._id,
        },
      },
    });

    // 3. Immediately update both pages
    revalidatePath("/products");
    revalidatePath("/");

    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "Failed to save product to Sanity. Check your token and keys." };
  }
}
export async function updateProductAction(formData: FormData) {
  const passcode = formData.get("passcode")?.toString() ?? "";
  if (passcode !== process.env.STUDIO_PASSCODE) {
    return { error: "Invalid studio passcode." };
  }

  const id = formData.get("id")?.toString();
  const title = formData.get("title")?.toString().trim();
  const category = formData.get("category")?.toString().trim();
  const price = formData.get("price")?.toString().trim() || undefined;
  const dimensions = formData.get("dimensions")?.toString().trim() || undefined;
  const featured = formData.get("featured") === "on";
  const imageFile = formData.get("image") as File | null;

  if (!id || !title || !category) {
    return { error: "Product ID, title, and category are required." };
  }

  try {
    const patchData: Record<string, unknown> = {
      title,
      category,
      price,
      dimensions,
      featured,
    };

    // Only upload a new image if the client actually chose one
    if (imageFile && imageFile.size > 0) {
      const imageAsset = await writeClient.assets.upload("image", imageFile, {
        filename: imageFile.name,
      });
      patchData.image = {
        _type: "image",
        asset: { _type: "reference", _ref: imageAsset._id },
      };
    }

    await writeClient.patch(id).set(patchData).commit();

    revalidatePath("/products");
    revalidatePath("/");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "Failed to update product in Sanity." };
  }
}

export async function deleteProductAction(formData: FormData) {
  const passcode = formData.get("passcode")?.toString() ?? "";
  if (passcode !== process.env.STUDIO_PASSCODE) {
    return { error: "Invalid studio passcode." };
  }

  const id = formData.get("id")?.toString();
  if (!id) {
    return { error: "Missing product ID." };
  }

  try {
    await writeClient.delete(id);

    revalidatePath("/products");
    revalidatePath("/");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "Failed to remove product from Sanity." };
  }
}