import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { isDbConfigured } from "@/config/env";
import { connectDB } from "@/lib/db/mongodb";
import { sendContactInquiryNotification } from "@/lib/email/send-contact-notification";
import { contactInquirySchema } from "@/lib/validations/contact";
import ContactInquiry from "@/models/contact-inquiry.model";

export async function POST(request: Request) {
  if (!isDbConfigured()) {
    return NextResponse.json(
      { success: false, message: "Contact form is temporarily unavailable." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 }
    );
  }

  const parsed = contactInquirySchema.safeParse(body);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Invalid form data";
    return NextResponse.json(
      { success: false, message: firstError },
      { status: 400 }
    );
  }

  try {
    await connectDB();

    const inquiry = await ContactInquiry.create({
      ...parsed.data,
      status: "new",
    });

    try {
      await sendContactInquiryNotification({
        ...parsed.data,
        inquiryId: String(inquiry._id),
      });
    } catch (emailError) {
      console.error("[contact] Email notification failed:", emailError);
    }

    revalidateTag("admin-dashboard", "max");

    return NextResponse.json(
      {
        success: true,
        message: "Thank you! We'll get back to you within 24 hours.",
        id: String(inquiry._id),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[contact] Failed to save inquiry:", error);
    return NextResponse.json(
      { success: false, message: "Failed to submit your message. Please try again." },
      { status: 500 }
    );
  }
}
