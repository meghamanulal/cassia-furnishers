import type { Metadata } from "next";
import { getUserAddresses } from "@/actions/addresses";
import { AddressForm } from "@/components/store/address-form";
import { DeleteAddressButton } from "@/components/store/delete-address-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export const metadata: Metadata = {
  title: "Addresses",
};

export default async function AddressesPage() {
  const addresses = await getUserAddresses();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-light tracking-tight">
            Addresses
          </h1>
          <p className="mt-2 text-muted-foreground">
            Manage your shipping and billing addresses.
          </p>
        </div>
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>
            Add Address
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Address</DialogTitle>
            </DialogHeader>
            <AddressForm />
          </DialogContent>
        </Dialog>
      </div>

      {addresses.length === 0 ? (
        <div className="rounded-xl border border-dashed py-16 text-center">
          <p className="text-muted-foreground">No saved addresses.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div key={addr._id} className="rounded-xl border p-5">
              <div className="flex items-start justify-between">
                <p className="font-medium">{addr.fullName}</p>
                {addr.isDefault && <Badge variant="secondary">Default</Badge>}
              </div>
              <address className="mt-3 text-sm not-italic text-muted-foreground">
                {addr.addressLine1}
                {addr.addressLine2 && <>, {addr.addressLine2}</>}
                <br />
                {addr.city}, {addr.state} {addr.postalCode}
                <br />
                {addr.country}
                <br />
                {addr.phone}
              </address>
              <div className="mt-4">
                <DeleteAddressButton addressId={addr._id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
