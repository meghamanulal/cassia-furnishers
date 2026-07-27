"use client";

import { InquiryStatusSelect } from "@/components/admin/inquiry-status-select";
import type { InquiryStatus } from "@/types";

interface InquiryStatusFormProps {
  inquiryId: string;
  currentStatus: InquiryStatus;
}

export function InquiryStatusForm({
  inquiryId,
  currentStatus,
}: InquiryStatusFormProps) {
  return (
    <div className="space-y-3 rounded-xl border p-5">
      <h3 className="font-medium">Ticket Status</h3>
      <p className="text-sm text-muted-foreground">
        Changes save automatically when you select a new status.
      </p>
      <InquiryStatusSelect
        inquiryId={inquiryId}
        status={currentStatus}
        className="w-full min-w-0"
      />
    </div>
  );
}
