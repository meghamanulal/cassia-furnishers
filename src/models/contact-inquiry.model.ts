import mongoose, { Schema, type Document, type Model } from "mongoose";
import { CLOSED_INQUIRY_RETENTION_SECONDS } from "@/lib/constants";
import type { InquiryStatus } from "@/types";

export interface IContactInquiry extends Document {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  /** Set when status becomes closed; used for 30-day auto-deletion. */
  closedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const contactInquirySchema = new Schema<IContactInquiry>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [20, "Phone cannot exceed 20 characters"],
    },
    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
      maxlength: [200, "Subject cannot exceed 200 characters"],
    },
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      maxlength: [5000, "Message cannot exceed 5000 characters"],
    },
    status: {
      type: String,
      enum: ["new", "contacted", "closed"],
      default: "new",
    },
    closedAt: { type: Date },
  },
  { timestamps: true }
);

contactInquirySchema.index({ status: 1, createdAt: -1 });
contactInquirySchema.index({ email: 1 });
contactInquirySchema.index({ createdAt: -1 });
contactInquirySchema.index(
  { closedAt: 1 },
  {
    expireAfterSeconds: CLOSED_INQUIRY_RETENTION_SECONDS,
    partialFilterExpression: { status: "closed", closedAt: { $type: "date" } },
  }
);

const ContactInquiry: Model<IContactInquiry> =
  mongoose.models.ContactInquiry ??
  mongoose.model<IContactInquiry>("ContactInquiry", contactInquirySchema);

export default ContactInquiry;
