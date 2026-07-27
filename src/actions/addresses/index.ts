"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db/mongodb";
import { auth } from "@/lib/auth";
import { addressSchema } from "@/lib/validations/checkout";
import Address from "@/models/address.model";

export type AddressActionResult = {
  success: boolean;
  message?: string;
};

export async function saveAddress(
  formData: FormData
): Promise<AddressActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: "Please sign in." };
  }

  const parsed = addressSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    addressLine1: formData.get("addressLine1"),
    addressLine2: formData.get("addressLine2"),
    city: formData.get("city"),
    state: formData.get("state"),
    postalCode: formData.get("postalCode"),
    country: formData.get("country") || "India",
  });

  if (!parsed.success) {
    return { success: false, message: "Please check your address details." };
  }

  try {
    await connectDB();

    const isDefault = formData.get("isDefault") === "true";
    const addressId = formData.get("addressId") as string | null;

    if (isDefault) {
      await Address.updateMany(
        { user: session.user.id },
        { isDefault: false }
      );
    }

    if (addressId) {
      await Address.findOneAndUpdate(
        { _id: addressId, user: session.user.id },
        { ...parsed.data, isDefault }
      );
    } else {
      const count = await Address.countDocuments({ user: session.user.id });
      await Address.create({
        user: session.user.id,
        type: "both",
        ...parsed.data,
        isDefault: isDefault || count === 0,
      });
    }

    revalidatePath("/account/addresses");
    return { success: true, message: "Address saved." };
  } catch {
    return { success: false, message: "Failed to save address." };
  }
}

export async function deleteAddress(
  addressId: string
): Promise<AddressActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: "Please sign in." };
  }

  try {
    await connectDB();
    await Address.deleteOne({ _id: addressId, user: session.user.id });
    revalidatePath("/account/addresses");
    return { success: true, message: "Address deleted." };
  } catch {
    return { success: false, message: "Failed to delete address." };
  }
}

export async function getUserAddresses() {
  const session = await auth();
  if (!session?.user?.id) return [];

  await connectDB();
  const addresses = await Address.find({ user: session.user.id })
    .sort({ isDefault: -1, createdAt: -1 })
    .lean();

  return addresses.map((a) => ({
    _id: String(a._id),
    fullName: a.fullName,
    phone: a.phone,
    addressLine1: a.addressLine1,
    addressLine2: a.addressLine2,
    city: a.city,
    state: a.state,
    postalCode: a.postalCode,
    country: a.country,
    isDefault: a.isDefault,
  }));
}
