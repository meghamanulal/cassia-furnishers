"use client";

import { useState, useTransition } from "react";
import { setInquiryStatus } from "@/actions/admin/inquiries";
import { INQUIRY_STATUS_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { InquiryStatus } from "@/types";
import { Loader2 } from "lucide-react";

const STATUSES: InquiryStatus[] = ["new", "contacted", "closed"];

export const INQUIRY_STATUS_SELECT_STYLES: Record<InquiryStatus, string> = {
  new: "border-amber-300 bg-amber-50 text-amber-900 focus-visible:ring-amber-400/50",
  contacted:
    "border-blue-300 bg-blue-50 text-blue-900 focus-visible:ring-blue-400/50",
  closed:
    "border-green-300 bg-green-50 text-green-900 focus-visible:ring-green-400/50",
};

export type InquiryStatusChangePhase = "optimistic" | "confirmed" | "reverted";

interface InquiryStatusSelectProps {
  inquiryId: string;
  status: InquiryStatus;
  onStatusChange?: (
    newStatus: InquiryStatus,
    previousStatus: InquiryStatus,
    phase: InquiryStatusChangePhase
  ) => void;
  disabled?: boolean;
  className?: string;
}

export function InquiryStatusSelect({
  inquiryId,
  status: initialStatus,
  onStatusChange,
  disabled = false,
  className,
}: InquiryStatusSelectProps) {
  const [status, setStatus] = useState(initialStatus);
  const [isPending, startTransition] = useTransition();

  function handleChange(nextStatus: InquiryStatus) {
    if (nextStatus === status || isPending || disabled) return;

    const previousStatus = status;
    setStatus(nextStatus);
    onStatusChange?.(nextStatus, previousStatus, "optimistic");

    startTransition(async () => {
      const result = await setInquiryStatus(inquiryId, nextStatus);
      if (result.success) {
        toast.success(result.message);
        onStatusChange?.(nextStatus, previousStatus, "confirmed");
      } else {
        setStatus(previousStatus);
        onStatusChange?.(previousStatus, nextStatus, "reverted");
        toast.error(result.message);
      }
    });
  }

  return (
    <div className={cn("relative inline-flex min-w-[130px]", className)}>
      <select
        value={status}
        onChange={(e) => handleChange(e.target.value as InquiryStatus)}
        disabled={disabled || isPending}
        aria-label="Inquiry status"
        className={cn(
          "h-8 w-full cursor-pointer appearance-none rounded-lg border px-2.5 pr-8 text-sm font-medium shadow-sm transition-colors",
          "focus-visible:outline-none focus-visible:ring-2",
          "disabled:cursor-not-allowed disabled:opacity-60",
          INQUIRY_STATUS_SELECT_STYLES[status]
        )}
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {INQUIRY_STATUS_LABELS[s]}
          </option>
        ))}
      </select>
      {isPending ? (
        <Loader2 className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 animate-spin opacity-70" />
      ) : (
        <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[10px] opacity-60">
          ▾
        </span>
      )}
    </div>
  );
}
