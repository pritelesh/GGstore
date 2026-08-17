import mongoose, { Schema, model, models, InferSchemaType } from "mongoose";
import type { ProductRef } from "./Product";

const orderItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    image: { type: String },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    size: { type: String },
    color: { type: String },
    vendorId: { type: Schema.Types.ObjectId, ref: "Vendor" },
  },
  { _id: false }
);

export const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    vendorId: { type: Schema.Types.ObjectId, ref: "Vendor", index: true },
    vendorName: { type: String },
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, trim: true },
    items: { type: [orderItemSchema], required: true },
    shippingAddress: {
      street: { type: String, required: true },
      area: { type: String },
      city: { type: String, required: true },
      state: { type: String },
      zip: { type: String },
      country: { type: String, default: "Bangladesh" },
    },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "BDT" },
    status: {
      type: String,
      enum: [
        "Order Placed",
        "Payment Confirmed",
        "Seller Processing",
        "Shipped",
        "Out for Delivery",
        "Delivered",
      ],
      default: "Order Placed",
      index: true,
    },
    courier: {
      name: { type: String },
      trackingId: { type: String },
      trackingUrl: { type: String },
    },
    paymentMethod: { type: String },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

orderSchema.index({ orderNumber: 1 }, { unique: true });
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ vendorId: 1, createdAt: -1 });

export type Order = InferSchemaType<typeof orderSchema> & {
  _id: mongoose.Types.ObjectId;
};

export type OrderItem = InferSchemaType<typeof orderItemSchema> & {
  productId: ProductRef;
};

export const Order =
  (models.Order as mongoose.Model<Order>) ||
  model<Order>("Order", orderSchema);

export default Order;