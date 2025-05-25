import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "نام محصول الزامی است"],
      trim: true,
      minlength: [3, "نام محصول باید حداقل ۳ حرف باشد"],
      maxlength: [100, "نام محصول نباید بیشتر از ۱۰۰ حرف باشد"],
    },
    imageUrl: {
      type: String,
      required: [true, "آدرس تصویر محصول الزامی است"],
      trim: true,
      validate: {
        validator: function (v) {
          return /^https?:\/\/.+\.(jpg|jpeg|png|webp|gif)$/i.test(v);
        },
        message: "فرمت آدرس تصویر معتبر نیست (jpg، png، ...)",
      },
    },
    fileUrl: {
      type: String,
      required: [true, "آدرس فایل محصول الزامی است"],
      trim: true,
      validate: {
        validator: function (v) {
          return /^https?:\/\/.+\.(pdf|zip)$/i.test(v);
        },
        message: "فقط فایل‌های PDF یا ZIP مجاز هستند",
      },
    },
    description: {
      type: String,
      required: [true, "توضیحات محصول الزامی است"],
      minlength: [10, "توضیحات باید حداقل ۱۰ حرف باشد"],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "دسته‌بندی محصول الزامی است"],
    },
    tags: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Tag",
      },
    ],
    fileType: {
      type: String,
      enum: {
        values: ["pdf", "zip"],
        message: "نوع فایل فقط می‌تواند pdf یا zip باشد",
      },
      required: [true, "نوع فایل الزامی است"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    saleStatus: {
      type: String,
      enum: {
        values: ["available", "sold_out", "coming_soon"],
        message: "وضعیت فروش معتبر نیست",
      },
      default: "available",
    },
    price: {
      type: Number,
      required: [true, "قیمت الزامی است"],
      min: [0, "قیمت نمی‌تواند منفی باشد"],
    },
    discountedPrice: {
      type: Number,
      default: 0,
      min: [0, "قیمت تخفیفی نمی‌تواند منفی باشد"],
      validate: {
        validator: function (value) {
          return value == null || value <= this.price;
        },
        message: "قیمت تخفیفی نباید بیشتر از قیمت اصلی باشد",
      },
    },
  },
  { timestamps: true }
);

export default mongoose.models.Product || mongoose.model("Product", ProductSchema);
