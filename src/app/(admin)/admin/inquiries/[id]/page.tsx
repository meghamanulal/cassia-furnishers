import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminInquiry } from "@/actions/admin/inquiries";
import { DeleteInquiryButton } from "@/components/admin/delete-inquiry-button";
import { InquiryDetailHeader } from "@/components/admin/inquiry-detail-header";
import { InquiryStatusForm } from "@/components/admin/inquiry-status-form";
import { formatDate } from "@/lib/utils/format";
import { Separator } from "@/components/ui/separator";
import { adminMetadata } from "@/lib/seo/admin-metadata";

interface InquiryDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: InquiryDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  return adminMetadata(`Inquiry ${id}`, `/admin/inquiries/${id}`);
}

export default async function AdminInquiryDetailPage({
  params,
}: InquiryDetailPageProps) {
  const { id } = await params;
  const inquiry = await getAdminInquiry(id);
  if (!inquiry) notFound();

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/inquiries"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to inquiries
        </Link>
        <InquiryDetailHeader
          inquiryId={inquiry._id}
          subject={inquiry.subject}
          status={inquiry.status}
        />
        <p className="mt-2 text-muted-foreground">
          {formatDate(inquiry.createdAt)} · {inquiry.name} ({inquiry.email})
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border p-6">
            <h2 className="font-medium">Message</h2>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
              {inquiry.message}
            </p>
          </div>

          <div className="rounded-xl border p-6">
            <h2 className="font-medium">Contact Details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Name</dt>
                <dd className="font-medium">{inquiry.name}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Email</dt>
                <dd>
                  <a
                    href={`mailto:${inquiry.email}`}
                    className="font-medium hover:text-primary"
                  >
                    {inquiry.email}
                  </a>
                </dd>
              </div>
              {inquiry.phone && (
                <div>
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd>
                    <a
                      href={`tel:${inquiry.phone}`}
                      className="font-medium hover:text-primary"
                    >
                      {inquiry.phone}
                    </a>
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-muted-foreground">Subject</dt>
                <dd className="font-medium">{inquiry.subject}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="space-y-6">
          <InquiryStatusForm
            inquiryId={inquiry._id}
            currentStatus={inquiry.status}
          />

          {inquiry.autoDeleteAt && (
            <p className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">
              This closed inquiry will be deleted automatically on{" "}
              {formatDate(inquiry.autoDeleteAt)}.
            </p>
          )}

          <Separator />

          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Last updated {formatDate(inquiry.updatedAt)}
            </p>
            <DeleteInquiryButton inquiryId={inquiry._id} />
          </div>
        </div>
      </div>
    </div>
  );
}
