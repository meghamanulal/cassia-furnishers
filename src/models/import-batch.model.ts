import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { IImportError, ImportBatchStatus, ImportMethod } from "@/types";

export interface IImportBatch extends Document {
  filename: string;
  status: ImportBatchStatus;
  totalFiles: number;
  processedFiles: number;
  createdProducts: number;
  skippedProducts: number;
  updatedProducts: number;
  createdCategories: number;
  importErrors: IImportError[];
  importMethod: ImportMethod;
  uploadedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const importErrorSchema = new Schema<IImportError>(
  {
    file: { type: String, required: true },
    message: { type: String, required: true },
  },
  { _id: false }
);

const importBatchSchema = new Schema<IImportBatch>(
  {
    filename: { type: String, required: true },
    status: {
      type: String,
      enum: ["processing", "completed", "failed"],
      default: "processing",
    },
    totalFiles: { type: Number, default: 0, min: 0 },
    processedFiles: { type: Number, default: 0, min: 0 },
    createdProducts: { type: Number, default: 0, min: 0 },
    skippedProducts: { type: Number, default: 0, min: 0 },
    updatedProducts: { type: Number, default: 0, min: 0 },
    createdCategories: { type: Number, default: 0, min: 0 },
    importErrors: { type: [importErrorSchema], default: [] },
    importMethod: {
      type: String,
      enum: ["folder", "ai", "manual", "cloudinary"],
      default: "folder",
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

importBatchSchema.index({ status: 1 });
importBatchSchema.index({ createdAt: -1 });
importBatchSchema.index({ uploadedBy: 1, createdAt: -1 });

const ImportBatch: Model<IImportBatch> =
  mongoose.models.ImportBatch ??
  mongoose.model<IImportBatch>("ImportBatch", importBatchSchema);

export default ImportBatch;
