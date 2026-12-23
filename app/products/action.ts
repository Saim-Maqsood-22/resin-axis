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
  const passcodeEnv = process.env.STUDIO_PASSCODE;
  if (!passcodeEnv) return false;

  const cookieStore = await cookies();
  if (cookieStore.get(ADMIN_COOKIE)?.value === passcodeEnv) {
    return true;
  }

  const passcode = formData?.get("passcode")?.toString() ?? "";
  return Boolean(passcode && passcode === passcodeEnv);
}

export async function unlockStudioAction(formData: FormData) {
  const passcodeEnv = process.env.STUDIO_PASSCODE;
  const passcode = formData.get("passcode")?.toString() ?? "";
  if (!passcodeEnv || !passcode || passcode !== passcodeEnv) {
    return { error: "Invalid studio passcode." };
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, passcode, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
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

    const created = await writeClient.create({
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
    return { success: true, id: created._id };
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
  const priceRaw = formData.get("price")?.toString().trim() ?? "";
  const dimensionsRaw = formData.get("dimensions")?.toString().trim() ?? "";
  const featured = formData.get("featured") === "on";
  const imageFile = formData.get("image") as File | null;

  if (!id || !title || !category) {
    return { error: "Product ID, title, and category are required." };
  }

  try {
    const setData: Record<string, unknown> = {
      title,
      category,
      featured,
    };
    const unsetFields: string[] = [];

    if (priceRaw) {
      setData.price = priceRaw;
    } else {
      unsetFields.push("price");
    }

    if (dimensionsRaw) {
      setData.dimensions = dimensionsRaw;
    } else {
      unsetFields.push("dimensions");
    }

    if (imageFile && imageFile.size > 0) {
      const imageAsset = await writeClient.assets.upload("image", imageFile, {
        filename: imageFile.name,
      });
      setData.image = {
        _type: "image",
        asset: { _type: "reference", _ref: imageAsset._id },
      };
    }

    let patch = writeClient.patch(id).set(setData);
    if (unsetFields.length > 0) {
      patch = patch.unset(unsetFields);
    }
    await patch.commit();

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
    const publishedId = id.replace(/^drafts\./, "");
    await writeClient.delete(id).catch(() => null);
    if (publishedId !== id) {
      await writeClient.delete(publishedId).catch(() => null);
    }

    revalidatePath("/products");
    revalidatePath("/");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "Failed to remove product from Sanity." };
  }
}