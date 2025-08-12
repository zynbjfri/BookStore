import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        price: {
          type: Number,
          required: true,
        },
      },
    ],
    discountPrice: {
      type: Number,
      default: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
    },
    finalPrice: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["در انتظار", "در حال پردازش", "تکمیل شده", "لغو شده"],
      default: "در انتظار",
    },
    trackingCode: {
      type: String,
    },
    paymentMethod: {
      type: String,
      enum: ["درگاه بانکی", "کیف پول"],
      default: "درگاه بانکی",
    },
    isDownloadable: {
      type: Boolean,
      default: false,
    },
    paidAt: {
      type: Date,
    },
  },

  { timestamps: true }
);

export default mongoose.models.Order || mongoose.model("Order", OrderSchema);
