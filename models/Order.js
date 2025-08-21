import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        discountedPrice: { type: Number, default: 0, min: 0 },
      },
    ],
    discountPrice: { type: Number, default: 0 },
    totalPrice: { type: Number, required: true },
    totalDiscountedPrice: { type: Number, default: 0, min: 0 },
    finalPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed", "canceled"],
      default: "pending",
      required: true,
    },
    trackingCode: { type: String },
    paymentMethod: {
      type: String,
      enum: ["gateway", "wallet"],
      default: "gateway",
    },
    type: {
      type: String,
      enum: ["productPayment", "walletPayment"],
      default: "productPayment",
    },
    isDownloadable: { type: Boolean, default: false },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.models.Order || mongoose.model("Order", OrderSchema);
