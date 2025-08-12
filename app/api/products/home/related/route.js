import connectToDatabase from "@/app/lib/db";
import Product from "@/models/Product";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const categoryId = searchParams.get("categoryId");

  await connectToDatabase();

  try {
    let query = {};

    console.log("📌 categoryId from query:", categoryId);

    if (categoryId) {
      // اطمینان از اینکه categoryId به ObjectId تبدیل میشه
      query.category = new mongoose.Types.ObjectId(categoryId);
    }
    console.log("🛠 Final Query:", query);

    const relatedProducts = await Product.find(query, null, {
      strictPopulate: false,
    })
      .limit(8)
      .populate("bookId", "author")
      .select("name price imageUrl bookId");

    console.log("📦 Found Products:", relatedProducts);

    // اگر محصول مرتبطی پیدا نشد، آرایه خالی برگردونیم، نه خطا
    if (!relatedProducts.length) {
      return NextResponse.json([]);
    }

    // اضافه کردن نام نویسنده به خروجی
    const productsWithAuthor = relatedProducts.map((p) => ({
      ...p.toObject(),
      author: p.bookId?.author || "نامشخص",
    }));

    return NextResponse.json(productsWithAuthor);
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "خطا در دریافت محصولات مرتبط" },
      { status: 500 }
    );
  }
}
