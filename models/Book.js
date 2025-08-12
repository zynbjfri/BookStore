import mongoose from "mongoose";

const BookSchema = new mongoose.Schema(
  {
    name: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "نام محصول الزامی است"],
    },
    author: {
      type: String,
      trim: true,
      required: [true, "نام نویسنده الزامی است"],
    },
    translator: {
      type: String,
      required: true,
      trim: true,
    },
    publications: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "دسته‌بندی محصول الزامی است"],
    },
    // rating: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "Comment",
    //   // required: true,
    //   min: 1,
    //   max: 5,
    // },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true, // یا اختیاری
    },
  },
  { timestamps: true }
);

export default mongoose.models.Book || mongoose.model("Book", BookSchema);
