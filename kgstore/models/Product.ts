import mongoose, {
  Schema,
  model,
  models,
  InferSchemaType,
  Types,
} from "mongoose";

export const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    vendorId: {
      type: Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
      index: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    discount: { type: Number, default: 0, min: 0, max: 100 },
    currency: { type: String, default: "BDT" },
    images: { type: [String], default: [] },
    thumbnail: { type: String },
    sizes: { type: [String], default: [] },
    colors: { type: [String], default: [] },
    variants: { type: Schema.Types.Mixed },
    specs: { type: Schema.Types.Mixed },
    stock: { type: Number, default: 0, min: 0 },
    sold: { type: Number, default: 0 },
    tags: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["pending", "live", "rejected"],
      default: "pending",
      index: true,
    },
    rejectionReason: { type: String },
    brand: { type: String },
    sku: { type: String, trim: true },
    weight: { type: String },
    warranty: { type: String },
    vendorName: { type: String },
    categoryName: { type: String },
  },
  { timestamps: true }
);

productSchema.index({ vendorId: 1, categoryId: 1 });
productSchema.index({ name: "text", description: "text", tags: "text" });

export type Product = InferSchemaType<typeof productSchema> & {
  _id: mongoose.Types.ObjectId;
};

export interface ProductItem extends Omit<Product, "images" | "sizes" | "colors" | "tags" | "variants" | "specs"> {
  quantity?: number;
}

export type ProductRef = Types.ObjectId;

export const Product =
  (models.Product as mongoose.Model<Product>) ||
  model<Product>("Product", productSchema);

export default Product;