"use client";

import { useActionState, useState } from "react";
import { saveAddress, type AddressActionResult } from "@/actions/addresses";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";

const initialState: AddressActionResult = { success: false };

interface AddressFormProps {
  address?: {
    _id: string;
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    isDefault: boolean;
  };
  onSuccess?: () => void;
}

export function AddressForm({ address, onSuccess }: AddressFormProps) {
  const [isDefault, setIsDefault] = useState(address?.isDefault ?? false);
  const [, formAction, isPending] = useActionState(
    async (prev: AddressActionResult, formData: FormData) => {
      const result = await saveAddress(formData);
      if (result.success) {
        toast.success(result.message);
        onSuccess?.();
      } else {
        toast.error(result.message);
      }
      return result;
    },
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      {address && (
        <input type="hidden" name="addressId" value={address._id} />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="fullName">Full Name</Label>
          <Input
            id="fullName"
            name="fullName"
            defaultValue={address?.fullName}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            name="phone"
            defaultValue={address?.phone}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="addressLine1">Address</Label>
          <Input
            id="addressLine1"
            name="addressLine1"
            defaultValue={address?.addressLine1}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="addressLine2">Apartment, suite, etc.</Label>
          <Input
            id="addressLine2"
            name="addressLine2"
            defaultValue={address?.addressLine2}
          />
        </div>
        <div>
          <Label htmlFor="city">City</Label>
          <Input id="city" name="city" defaultValue={address?.city} required />
        </div>
        <div>
          <Label htmlFor="state">State</Label>
          <Input id="state" name="state" defaultValue={address?.state} required />
        </div>
        <div>
          <Label htmlFor="postalCode">Postal Code</Label>
          <Input
            id="postalCode"
            name="postalCode"
            defaultValue={address?.postalCode}
            required
          />
        </div>
        <div>
          <Label htmlFor="country">Country</Label>
          <Input
            id="country"
            name="country"
            defaultValue={address?.country ?? "India"}
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input type="hidden" name="isDefault" value={String(isDefault)} />
        <Checkbox
          id="isDefault"
          checked={isDefault}
          onCheckedChange={(checked) => setIsDefault(Boolean(checked))}
        />
        <Label htmlFor="isDefault">Set as default address</Label>
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : address ? "Update Address" : "Add Address"}
      </Button>
    </form>
  );
}
