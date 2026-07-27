import type { Metadata } from "next";
import { Suspense } from "react";
import {
  getAdminInquiries,
  getInquiryFilterCounts,
} from "@/actions/admin/inquiries";
import { InquiriesBoard } from "@/components/admin/inquiries-board";
import { InquiriesFilters } from "@/components/admin/inquiries-filters";
import { adminMetadata } from "@/lib/seo/admin-metadata";
import type { InquiryStatus } from "@/types";

export const metadata: Metadata = adminMetadata(
  "Contact Inquiries",
  "/admin/inquiries"
);

interface InquiriesPageProps {
  searchParams: Promise<{ page?: string; status?: string; search?: string }>;
}

export default async function AdminInquiriesPage({
  searchParams,
}: InquiriesPageProps) {
  const params = await searchParams;
  const status =
    params.status && ["new", "contacted", "closed"].includes(params.status)
      ? (params.status as InquiryStatus)
      : undefined;

  const [{ inquiries, total, page, totalPages }, counts] = await Promise.all([
    getAdminInquiries({
      page: params.page ? parseInt(params.page, 10) : 1,
      status,
      search: params.search,
    }),
    getInquiryFilterCounts(params.search),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-light tracking-tight">
          Contact Inquiries
        </h1>
        <p className="mt-2 text-muted-foreground">
          Triage and respond to contact form messages. Closed inquiries are
          removed automatically after 30 days.
        </p>
      </div>

      <Suspense fallback={null}>
        <InquiriesFilters />
      </Suspense>

      <InquiriesBoard
        key={`${status ?? "all"}-${params.search ?? ""}-${page}`}
        initialInquiries={inquiries}
        initialCounts={counts}
        activeFilter={status ?? ""}
        search={params.search}
        page={page}
        totalPages={totalPages}
        total={total}
      />
    </div>
  );
}
