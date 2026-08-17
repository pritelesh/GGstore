import mongoose, { Schema, model, models, InferSchemaType } from "mongoose";

export const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    parent: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    image: { type: String },
    icon: { type: String },
    description: { type: String },
    subcategories: { type: [String], default: [] },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

categorySchema.index({ parent: 1, sortOrder: 1 });

export type Category = InferSchemaType<typeof categorySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Category =
  (models.Category as mongoose.Model<Category>) ||
  model<Category>("Category", categorySchema);

export default Category;