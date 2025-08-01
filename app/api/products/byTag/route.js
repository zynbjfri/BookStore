import { NextResponse } from "next/server";
import connectToDatabase from "@/app/lib/db";
import Product from "@/models/Product";
import Tag from "@/models/Tag";

export async function GET(request) {
  await connectToDatabase();
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");

  if (!q || q.trim().length < 1) {
    return NextResponse.json({ message: "برچسب الزامی است" }, { status: 400 });
  }

  try {
    const tag = await Tag.findOne({ name: q.trim(), isActive: true });
    if (!tag) {
      return NextResponse.json([]);
    }

    const products = await Product.find({ tags: tag._id, isActive: true })
      .select("_id name imageUrl price description discountedPrice")
      .lean();

    return NextResponse.json(products);
  } catch (err) {
    console.error("API Error:", err);
    return NextResponse.json({ message: "خطا در دریافت محصولات" }, { status: 500 });
  }
}
