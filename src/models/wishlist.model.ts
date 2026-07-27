import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { IWishlistItem } from "@/types";

export interface IWishlist extends Document {
  user: Types.ObjectId;
  items: IWishlistItem[];
  createdAt: Date;
  updatedAt: Date;
}

const wishlistItemSchema = new Schema<IWishlistItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const wishlistSchema = new Schema<IWishlist>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: { type: [wishlistItemSchema], default: [] },
  },
  { timestamps: true }
);

wishlistSchema.index({ "items.product": 1 });

const Wishlist: Model<IWishlist> =
  mongoose.models.Wishlist ??
  mongoose.model<IWishlist>("Wishlist", wishlistSchema);

export default Wishlist;
