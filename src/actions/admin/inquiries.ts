"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db/mongodb";
import { requireAdmin } from "@/lib/admin/require-admin";
import { inquiryStatusSchema } from "@/lib/validations/contact";
import {
  buildInquiryStatusUpdate,
  getClosedInquiryDeletionDate,
  maintainClosedInquiries,
} from "@/lib/inquiries/expiry";
import ContactInquiry from "@/models/contact-inquiry.model";
import type { InquiryStatus } from "@/types";
import type { AdminActionResult } from "./products";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildInquirySearchQuery(options: {
  search?: string;
  status?: string;
}): Record<string, unknown> {
  const query: Record<string, unknown> = {};

  if (options.status && ["new", "contacted", "closed"].includes(options.status)) {
    query.status = options.status;
  }

  if (options.search?.trim()) {
    const pattern = escapeRegex(options.search.trim());
    query.$or = [
      { name: { $regex: pattern, $options: "i" } },
      { email: { $regex: pattern, $options: "i" } },
      { phone: { $regex: pattern, $options: "i" } },
      { subject: { $regex: pattern, $options: "i" } },
      { message: { $regex: pattern, $options: "i" } },
    ];
  }

  return query;
}

export async function getAdminInquiries(options: {
  page?: number;
  status?: string;
  search?: string;
  limit?: number;
} = {}) {
  await requireAdmin();
  await connectDB();
  await maintainClosedInquiries();

  const page = options.page ?? 1;
  const limit = options.limit ?? 20;
  const skip = (page - 1) * limit;
  const query = buildInquirySearchQuery(options);

  const [inquiries, total] = await Promise.all([
    ContactInquiry.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ContactInquiry.countDocuments(query),
  ]);

  return {
    inquiries: inquiries.map((inquiry) => ({
      _id: String(inquiry._id),
      name: inquiry.name,
      email: inquiry.email,
      phone: inquiry.phone,
      subject: inquiry.subject,
      message: inquiry.message,
      status: inquiry.status as InquiryStatus,
      createdAt: inquiry.createdAt.toISOString(),
    })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getAdminInquiry(id: string) {
  await requireAdmin();
  await connectDB();
  await maintainClosedInquiries();

  const inquiry = await ContactInquiry.findById(id).lean();
  if (!inquiry) return null;

  return {
    _id: String(inquiry._id),
    name: inquiry.name,
    email: inquiry.email,
    phone: inquiry.phone,
    subject: inquiry.subject,
    message: inquiry.message,
    status: inquiry.status as InquiryStatus,
    closedAt: inquiry.closedAt?.toISOString(),
    autoDeleteAt:
      inquiry.status === "closed" && inquiry.closedAt
        ? getClosedInquiryDeletionDate(inquiry.closedAt).toISOString()
        : undefined,
    createdAt: inquiry.createdAt.toISOString(),
    updatedAt: inquiry.updatedAt.toISOString(),
  };
}

export async function getInquiryFilterCounts(search?: string) {
  await requireAdmin();
  await connectDB();
  await maintainClosedInquiries();

  const baseQuery = buildInquirySearchQuery({ search });

  const [total, grouped] = await Promise.all([
    ContactInquiry.countDocuments(baseQuery),
    ContactInquiry.aggregate([
      { $match: baseQuery },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
  ]);

  const counts: Record<"all" | InquiryStatus, number> = {
    all: total,
    new: 0,
    contacted: 0,
    closed: 0,
  };

  for (const row of grouped) {
    const status = row._id as InquiryStatus;
    if (status in counts) {
      counts[status] = row.count as number;
    }
  }

  return counts;
}

export async function setInquiryStatus(
  id: string,
  status: InquiryStatus
): Promise<AdminActionResult> {
  await requireAdmin();

  const parsed = inquiryStatusSchema.safeParse({ status });
  if (!parsed.success) {
    return { success: false, message: "Invalid status" };
  }

  try {
    await connectDB();
    const inquiry = await ContactInquiry.findByIdAndUpdate(
      id,
      buildInquiryStatusUpdate(parsed.data.status),
      { new: true }
    );

    if (!inquiry) {
      return { success: false, message: "Inquiry not found" };
    }

    revalidatePath("/admin/inquiries");
    revalidatePath(`/admin/inquiries/${id}`);
    revalidateTag("admin-dashboard", "max");
    return { success: true, message: "Status updated" };
  } catch {
    return { success: false, message: "Failed to update inquiry" };
  }
}

export async function updateInquiryStatus(
  id: string,
  formData: FormData
): Promise<AdminActionResult> {
  const parsed = inquiryStatusSchema.safeParse({
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return { success: false, message: "Invalid status" };
  }

  return setInquiryStatus(id, parsed.data.status);
}

export async function deleteInquiry(id: string): Promise<AdminActionResult> {
  await requireAdmin();

  try {
    await connectDB();
    const result = await ContactInquiry.findByIdAndDelete(id);
    if (!result) {
      return { success: false, message: "Inquiry not found" };
    }

    revalidatePath("/admin/inquiries");
    revalidateTag("admin-dashboard", "max");
    return { success: true, message: "Inquiry deleted" };
  } catch {
    return { success: false, message: "Failed to delete inquiry" };
  }
}
