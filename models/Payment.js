import mongoose from "mongoose";

const PaymentSchema = new mongoose.Schema(
  {
    transactionId: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed", "cancelled"],
      default: "pending",
    },
    method: { type: String, enum: ["wallet", "zarinpal"], required: true },
    type: {
      type: String,
      enum: ["productPayment", "walletPayment"],
      default: "productPayment",
    },
    authority: { type: String },
    trackingCode: { type: String },
    paidAt: { type: Date },
    cardNumberMasked: { type: String, default: "" },
    ipAddress: { type: String, default: "" },
    gatewayResponse: { type: String, default: "" },
    errorMessage: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Payment ||
  mongoose.model("Payment", PaymentSchema);
