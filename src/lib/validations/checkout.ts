import { z } from "zod";

export const addressSchema = z.object({
  fullName: z.string().min(2, "Name is required").max(100),
  phone: z
    .string()
    .min(10, "Valid phone number required")
    .max(15)
    .regex(/^[+\d\s-]+$/, "Invalid phone number"),
  addressLine1: z.string().min(5, "Address is required").max(200),
  addressLine2: z.string().max(200).optional().or(z.literal("")),
  city: z.string().min(2, "City is required").max(100),
  state: z.string().min(2, "State is required").max(100),
  postalCode: z
    .string()
    .min(5, "Postal code is required")
    .max(10)
    .regex(/^\d{5,10}$/, "Invalid postal code"),
  country: z.string().default("India"),
});

export const checkoutSchema = z.object({
  shippingAddress: addressSchema,
  billingAddress: addressSchema.optional(),
  sameAsShipping: z.boolean().default(true),
  notes: z.string().max(500).optional(),
  couponCode: z.string().optional(),
});

export const couponSchema = z.object({
  code: z.string().min(1, "Coupon code is required").max(50),
});

export type AddressInput = z.infer<typeof addressSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
