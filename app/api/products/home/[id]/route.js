import connectToDatabase from "@/app/lib/db";
import Product from "@/models/Product";
import Book from "@/models/Book";
import Category from "@/models/Category";
import { NextResponse } from "next/server";
import Comment from "@/models/Comment";
import mongoose from "mongoose";

export async function GET(req, { params }) {
  const { id } = params;

  await connectToDatabase();

  try {
    // دریافت محصول
    const product = await Product.findById(id)
      .populate("category")
      .populate("bookId");

    if (!product) {
      return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });
    }

    const comments = await Comment.find({
      productName: new mongoose.Types.ObjectId(id),
    }).select("rating");

    // محاسبه میانگین امتیاز
    let averageRating = 0;
    if (comments.length > 0) {
      const total = comments.reduce((sum, comment) => sum + comment.rating, 0);
      averageRating = total / comments.length;
    }

    // ساخت خروجی با امتیاز و تعداد نظرات
    const productData = {
      ...product.toObject(),
      averageRating,
      totalReviews: comments.length,
    };

    return NextResponse.json({ product: productData });
  } catch (error) {
    console.error("خطا در دریافت محصول:", error);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
