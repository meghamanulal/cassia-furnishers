import "server-only";

import { CLOSED_INQUIRY_RETENTION_SECONDS } from "@/lib/constants";
import ContactInquiry from "@/models/contact-inquiry.model";
import type { InquiryStatus } from "@/types";

export function buildInquiryStatusUpdate(status: InquiryStatus) {
  if (status === "closed") {
    return {
      $set: { status, closedAt: new Date() },
    };
  }

  return {
    $set: { status },
    $unset: { closedAt: 1 },
  };
}

export function getClosedInquiryDeletionDate(closedAt: Date): Date {
  return new Date(
    closedAt.getTime() + CLOSED_INQUIRY_RETENTION_SECONDS * 1000
  );
}

/** Backfill missing timestamps and purge closed inquiries past retention. */
export async function maintainClosedInquiries(): Promise<void> {
  await ContactInquiry.updateMany(
    {
      status: "closed",
      $or: [{ closedAt: { $exists: false } }, { closedAt: null }],
    },
    [{ $set: { closedAt: "$updatedAt" } }]
  );

  const cutoff = new Date(
    Date.now() - CLOSED_INQUIRY_RETENTION_SECONDS * 1000
  );

  await ContactInquiry.deleteMany({
    status: "closed",
    closedAt: { $lte: cutoff },
  });
}
