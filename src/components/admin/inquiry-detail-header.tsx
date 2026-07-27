"use client";

import { InquiryStatusSelect } from "@/components/admin/inquiry-status-select";
import type { InquiryStatus } from "@/types";

interface InquiryDetailHeaderProps {
  inquiryId: string;
  subject: string;
  status: InquiryStatus;
}

export function InquiryDetailHeader({
  inquiryId,
  subject,
  status,
}: InquiryDetailHeaderProps) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <h1 className="font-heading text-3xl font-light">{subject}</h1>
      <InquiryStatusSelect inquiryId={inquiryId} status={status} />
    </div>
  );
}
