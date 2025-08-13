import mongoose from "mongoose";
import connectToDatabase from "@/app/lib/db";
import Comment from "@/models/Comment";
import { NextResponse } from "next/server";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("product");

  await connectToDatabase();

  if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }

  try {
    const comments = await Comment.find({
      productName: mongoose.Types.ObjectId(productId), // اینجا اصلاح شده
      approved: true,
    })
      .populate("user", "firstname lastname")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(comments);
  } catch (error) {
    console.error("Comments API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
