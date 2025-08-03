import { NextResponse } from "next/server";
import connectToDatabase from "@/app/lib/db";
import Tag from "@/models/Tag";
import Product from "@/models/Product";


export async function GET(request) {
  await connectToDatabase();
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");

  if (!q || q.trim().length < 1) {
    return NextResponse.json(
      { message: "عبارت جست‌وجو الزامی است" },
      { status: 400 }
    );
  }

  const regex = new RegExp(q.trim(), "i");

  try {
    const [products, tags] = await Promise.all([
      Product.find({ name: regex, isActive: true })
        .select("_id name")
        .lean(),
      Tag.find({ name: regex, isActive: true })
        .select("_id name")
        .lean(),
    ]);

    const result = [
      ...products.map((item) => ({ ...item, type: "product" })),
      ...tags.map((item) => ({ ...item, type: "tag" })),
    ];

    return NextResponse.json(result);
  } catch (err) {
    console.error("Search API error:", err);
    return NextResponse.json(
      { message: "خطا در پردازش جست‌وجو" },
      { status: 500 }
    );
  }
}
