import { NextResponse } from "next/server";
import connectToDatabase from "@/app/lib/db";
import Product from "@/models/Product";
import Category from "@/models/Category";

export async function GET(request) {
  await connectToDatabase();
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");

  if (!q || q.trim().length < 1) {
    return NextResponse.json({ message: "دسته‌بندی الزامی است" }, { status: 400 });
  }
  try {
    const category = await Category.findOne({ name: q.trim(), isActive: true });
    if (!category) {
      return NextResponse.json([]);
    }
    const products = await Product.find({ categories: category._id, isActive: true })
      .select("_id name imageUrl price description discountedPrice")
      .lean();
      
    return NextResponse.json(products);
  } catch (err) {
    console.error("Category API Error:", err);
    return NextResponse.json({ message: "خطا در دریافت محصولات دسته‌بندی" }, { status: 500 });
  }
}