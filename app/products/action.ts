// app/products/actions.ts
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "next-sanity";

const ADMIN_COOKIE = "resin_studio_admin";

const writeClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2025-01-01",
  token: process.env.SANITY_API_WRITE_TOKEN!,
  useCdn: false,
});

async function isAuthorized(formData?: FormData) {
  const cookieStore = await cookies();
  if (
    Boolean(process.env.STUDIO_PASSCODE) &&
    cookieStore.get(ADMIN_COOKIE)?.value === process.env.STUDIO_PASSCODE
  ) {
    return true;
  }

  const passcode = formData?.get("passcode")?.toString() ?? "";
  return Boolean(passcode && passcode === process.env.STUDIO_PASSCODE);
}

export async function unlockStudioAction(formData: FormData) {
  const passcode = formData.get("passcode")?.toString() ?? "";
  if (!passcode || passcode !== process.env.STUDIO_PASSCODE) {
    return { error: "Invalid studio passcode." };
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, passcode, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // stays unlocked for 7 days
  });

  revalidatePath("/products");
  return { success: true };
}

export async function lockStudioAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
  revalidatePath("/products");
}

export async function addProductAction(formData: FormData) {
  if (!(await isAuthorized(formData))) {
    return { error: "Unauthorized. Please unlock Studio mode first." };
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
    const imageAsset = await writeClient.assets.upload("image", imageFile, {
      filename: imageFile.name,
    });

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

    revalidatePath("/products");
    revalidatePath("/");
    return { success: true };
  } catch (err) {
    console.error(err);
    return {
      error: "Failed to save product to Sanity. Check your token and keys.",
    };
  }
}

export async function updateProductAction(formData: FormData) {
  if (!(await isAuthorized(formData))) {
    return { error: "Unauthorized. Please unlock Studio mode first." };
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
  if (!(await isAuthorized(formData))) {
    return { error: "Unauthorized. Please unlock Studio mode first." };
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