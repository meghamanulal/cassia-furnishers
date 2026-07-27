"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import {
  InquiryStatusSelect,
  type InquiryStatusChangePhase,
} from "@/components/admin/inquiry-status-select";
import { DeleteInquiryButton } from "@/components/admin/delete-inquiry-button";
import { formatDate } from "@/lib/utils/format";
import { INQUIRY_STATUS_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { InquiryStatus } from "@/types";

export interface InquiryListItem {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface InquiryFilterCounts {
  all: number;
  new: number;
  contacted: number;
  closed: number;
}

interface InquiriesBoardProps {
  initialInquiries: InquiryListItem[];
  initialCounts: InquiryFilterCounts;
  activeFilter: InquiryStatus | "";
  search?: string;
  page: number;
  totalPages: number;
  total: number;
}

const FILTER_TABS: { value: InquiryStatus | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "new", label: INQUIRY_STATUS_LABELS.new },
  { value: "contacted", label: INQUIRY_STATUS_LABELS.contacted },
  { value: "closed", label: INQUIRY_STATUS_LABELS.closed },
];

function buildFilterHref(
  status: InquiryStatus | "",
  search?: string
): string {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (status) params.set("status", status);
  const query = params.toString();
  return query ? `/admin/inquiries?${query}` : "/admin/inquiries";
}

function adjustCounts(
  counts: InquiryFilterCounts,
  from: InquiryStatus,
  to: InquiryStatus,
  direction: 1 | -1
): InquiryFilterCounts {
  const delta = direction;
  return {
    ...counts,
    [from]: Math.max(0, counts[from] - delta),
    [to]: Math.max(0, counts[to] + delta),
  };
}

export function InquiriesBoard({
  initialInquiries,
  initialCounts,
  activeFilter,
  search,
  page,
  totalPages,
  total,
}: InquiriesBoardProps) {
  const [inquiries, setInquiries] = useState(initialInquiries);
  const [counts, setCounts] = useState(initialCounts);
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
  const removedInquiriesRef = useRef<Map<string, InquiryListItem>>(new Map());
  const removeTimersRef = useRef<Map<string, number>>(new Map());

  const scheduleRemoval = useCallback((inquiry: InquiryListItem) => {
    const existingTimer = removeTimersRef.current.get(inquiry._id);
    if (existingTimer) {
      window.clearTimeout(existingTimer);
    }

    removedInquiriesRef.current.set(inquiry._id, inquiry);
    setRemovingIds((prev) => new Set(prev).add(inquiry._id));

    const timer = window.setTimeout(() => {
      setInquiries((prev) => prev.filter((item) => item._id !== inquiry._id));
      setRemovingIds((prev) => {
        const next = new Set(prev);
        next.delete(inquiry._id);
        return next;
      });
      removeTimersRef.current.delete(inquiry._id);
    }, 220);

    removeTimersRef.current.set(inquiry._id, timer);
  }, []);

  const cancelRemoval = useCallback((inquiryId: string) => {
    const timer = removeTimersRef.current.get(inquiryId);
    if (timer) {
      window.clearTimeout(timer);
      removeTimersRef.current.delete(inquiryId);
    }

    const removed = removedInquiriesRef.current.get(inquiryId);
    if (removed) {
      setInquiries((prev) => {
        if (prev.some((item) => item._id === inquiryId)) return prev;
        return [...prev, removed].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
      removedInquiriesRef.current.delete(inquiryId);
    }

    setRemovingIds((prev) => {
      const next = new Set(prev);
      next.delete(inquiryId);
      return next;
    });
  }, []);

  const handleStatusChange = useCallback(
    (
      inquiry: InquiryListItem,
      newStatus: InquiryStatus,
      previousStatus: InquiryStatus,
      phase: InquiryStatusChangePhase
    ) => {
      if (newStatus === previousStatus) return;

      if (phase === "optimistic") {
        setCounts((prev) => adjustCounts(prev, previousStatus, newStatus, 1));

        if (activeFilter && activeFilter !== newStatus) {
          scheduleRemoval({ ...inquiry, status: newStatus });
          return;
        }

        setInquiries((prev) =>
          prev.map((item) =>
            item._id === inquiry._id ? { ...item, status: newStatus } : item
          )
        );
        return;
      }

      if (phase === "reverted") {
        setCounts((prev) => adjustCounts(prev, newStatus, previousStatus, 1));

        if (activeFilter && activeFilter !== newStatus) {
          cancelRemoval(inquiry._id);
          return;
        }

        setInquiries((prev) =>
          prev.map((item) =>
            item._id === inquiry._id ? { ...item, status: previousStatus } : item
          )
        );
      }
    },
    [activeFilter, cancelRemoval, scheduleRemoval]
  );

  const handleDelete = useCallback((inquiry: InquiryListItem) => {
    setCounts((prev) => ({
      all: Math.max(0, prev.all - 1),
      new: Math.max(0, prev.new - (inquiry.status === "new" ? 1 : 0)),
      contacted: Math.max(
        0,
        prev.contacted - (inquiry.status === "contacted" ? 1 : 0)
      ),
      closed: Math.max(0, prev.closed - (inquiry.status === "closed" ? 1 : 0)),
    }));
    setInquiries((prev) => prev.filter((item) => item._id !== inquiry._id));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const countKey = tab.value === "" ? "all" : tab.value;
          const count = counts[countKey];
          const isActive =
            activeFilter === tab.value ||
            (!activeFilter && tab.value === "");

          return (
            <Link
              key={tab.value || "all"}
              href={buildFilterHref(tab.value, search)}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted hover:bg-muted/80"
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-xs tabular-nums",
                  isActive
                    ? "bg-primary-foreground/15 text-primary-foreground"
                    : "bg-background/80 text-muted-foreground"
                )}
              >
                {count}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Inquiry</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Received</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {inquiries.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-12 text-center text-muted-foreground"
                >
                  {search
                    ? "No inquiries match your search"
                    : activeFilter
                      ? `No ${INQUIRY_STATUS_LABELS[activeFilter].toLowerCase()} inquiries`
                      : "No inquiries found"}
                </TableCell>
              </TableRow>
            ) : (
              inquiries.map((inquiry) => (
                <TableRow
                  key={inquiry._id}
                  className={cn(
                    "transition-opacity duration-200 hover:bg-muted/40",
                    removingIds.has(inquiry._id) && "opacity-0"
                  )}
                >
                  <TableCell>
                    <Link
                      href={`/admin/inquiries/${inquiry._id}`}
                      className="group block"
                    >
                      <p className="font-medium group-hover:text-primary">
                        {inquiry.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        #{inquiry._id.slice(-6).toUpperCase()}
                      </p>
                    </Link>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm">{inquiry.email}</p>
                    {inquiry.phone && (
                      <p className="text-xs text-muted-foreground">
                        {inquiry.phone}
                      </p>
                    )}
                  </TableCell>
                  <TableCell className="max-w-[260px]">
                    <Link
                      href={`/admin/inquiries/${inquiry._id}`}
                      className="line-clamp-2 text-sm hover:text-primary"
                    >
                      {inquiry.subject}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <InquiryStatusSelect
                      inquiryId={inquiry._id}
                      status={inquiry.status}
                      onStatusChange={(newStatus, previousStatus, phase) =>
                        handleStatusChange(
                          inquiry,
                          newStatus,
                          previousStatus,
                          phase
                        )
                      }
                    />
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                    {formatDate(inquiry.createdAt)}
                  </TableCell>
                  <TableCell>
                    <DeleteInquiryButton
                      inquiryId={inquiry._id}
                      variant="icon"
                      redirect={false}
                      onDeleted={() => handleDelete(inquiry)}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <p className="text-sm text-muted-foreground">
          Page {page} of {totalPages} · {total} inquiries
          {search ? ` matching "${search}"` : ""}
        </p>
      )}
    </div>
  );
}
