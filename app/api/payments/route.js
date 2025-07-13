import connectToDatabase from "@/app/lib/db";
import Payment from "@/models/Payment";
import "@/models/User";
import "@/models/Product";
import "@/models/Category";
import { getToken } from "next-auth/jwt";

export const dynamic = "force-dynamic"; // جلوگیری از کش شدن

export async function GET(req) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token || token.role !== "admin") {
    return new Response("دسترسی غیرمجاز", { status: 403 });
  }

  try {
    await connectToDatabase();

    const payments = await Payment.find({})
      .sort({ createdAt: -1 }) // جدیدترین‌ها اول
      .populate("user", "username firstname lastname email phoneNumber role")
      .populate({
        path: "product",
        select: "name imageUrl price discountedPrice category",
        populate: {
          path: "category",
          select: "name",
        },
      })
      .lean();

    return new Response(JSON.stringify(payments), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("خطا در دریافت پرداخت‌ها:", err);
    return new Response(
      JSON.stringify({ message: "خطا در دریافت اطلاعات پرداخت‌ها" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
