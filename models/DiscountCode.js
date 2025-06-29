import mongoose from "mongoose";

const DiscountCodeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, "کد تخفیف الزامی است"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    discountAmount: {
      type: Number,
      required: [true, "مقدار تخفیف الزامی است"],
      min: [0, "مقدار تخفیف نمی‌تواند منفی باشد"],
    },
    discountType: {
      type: String,
      enum: ["percent", "fixed"], // درصدی یا مبلغ ثابت
      required: [true, "نوع تخفیف الزامی است"],
    },
    maxDiscount: {
      type: Number,
      default: null, // فقط برای نوع درصدی
      min: [0, "سقف تخفیف نمی‌تواند منفی باشد"],
    },
    expiryDate: {
      type: Date,
      required: [true, "تاریخ انقضا الزامی است"],
    },
    usageLimit: {
      type: Number,
      default: null, // تعداد کل دفعات مجاز استفاده
      min: [0, "حداکثر دفعات استفاده نمی‌تواند منفی باشد"],
    },
    usageCount: {
      type: Number,
      default: 0, // چند بار تاکنون استفاده شده
      min: 0,
    },
    userUsage: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        count: { type: Number, default: 0 },
      },
    ],
    status: {
      type: String,
      enum: ["active", "inactive", "expired"],
      default: "active",
    },
  },
  { timestamps: true }
);

export default mongoose.models.DiscountCode || mongoose.model("DiscountCode", DiscountCodeSchema);
