import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { ICartItem } from "@/types";

export interface ICart extends Document {
  user?: Types.ObjectId;
  sessionId?: string;
  items: ICartItem[];
  couponCode?: string;
  createdAt: Date;
  updatedAt: Date;
}

const cartItemSchema = new Schema<ICartItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const cartSchema = new Schema<ICart>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User" },
    sessionId: { type: String, trim: true },
    items: { type: [cartItemSchema], default: [] },
    couponCode: String,
  },
  { timestamps: true }
);

cartSchema.index({ user: 1 }, { unique: true, sparse: true });
cartSchema.index({ sessionId: 1 }, { unique: true, sparse: true });
cartSchema.index({ updatedAt: 1 });

cartSchema.pre("validate", function (next) {
  if (!this.user && !this.sessionId) {
    next(new Error("Cart must have either a user or sessionId"));
  } else {
    next();
  }
});

const Cart: Model<ICart> =
  mongoose.models.Cart ?? mongoose.model<ICart>("Cart", cartSchema);

export default Cart;
