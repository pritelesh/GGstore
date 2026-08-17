import mongoose, { Schema, model, models, InferSchemaType } from "mongoose";

export const vendorSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    storeName: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    logo: { type: String },
    banner: { type: String },
    description: { type: String },
    ownerName: { type: String, trim: true },
    contactEmail: { type: String, trim: true },
    email: { type: String, trim: true },
    phone: { type: String, trim: true },
    shopAddress: { type: String },
    category: { type: String },
    nid: {
      number: { type: String },
      frontImage: { type: String },
      backImage: { type: String },
    },
    business: {
      tradeLicense: { type: String },
      tin: { type: String },
      bankName: { type: String },
      bankAccount: { type: String },
    },
    balance: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["Pending", "Verified", "Suspended", "Rejected"],
      default: "Pending",
      index: true,
    },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },
    totalProducts: { type: Number, default: 0 },
  },
  { timestamps: true }
);

vendorSchema.index({ userId: 1 });
vendorSchema.index({ status: 1 });

export type Vendor = InferSchemaType<typeof vendorSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Vendor =
  (models.Vendor as mongoose.Model<Vendor>) ||
  model<Vendor>("Vendor", vendorSchema);

export default Vendor;