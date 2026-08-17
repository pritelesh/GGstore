import mongoose, { Schema, model, models, InferSchemaType } from "mongoose";

export const withdrawalSchema = new Schema(
  {
    vendorId: {
      type: Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
      index: true,
    },
    vendorName: { type: String },
    amount: { type: Number, required: true, min: 1 },
    method: { type: String, required: true },
    account: { type: String },
    status: {
      type: String,
      enum: ["Pending", "Completed"],
      default: "Pending",
      index: true,
    },
  },
  { timestamps: true }
);

withdrawalSchema.index({ vendorId: 1, createdAt: -1 });

export type Withdrawal = InferSchemaType<typeof withdrawalSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const WithdrawalModel =
  (models.Withdrawal as mongoose.Model<Withdrawal>) ||
  model<Withdrawal>("Withdrawal", withdrawalSchema);

export default WithdrawalModel;