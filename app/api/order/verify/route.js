import connectToDatabase from "@/app/lib/db";
import { NextResponse } from "next/server";
import Order from "@/models/Order";
import Payment from "@/models/Payment";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import { verifyPayment } from "@/app/lib/zarinpal";

export async function GET(req) {
  try {
    await connectToDatabase();

    const { Authority, Status, orderId } = Object.fromEntries(
      new URL(req.url).searchParams
    );

    if (!Authority || !Status || !orderId)
      return NextResponse.json(
        { error: "پارامترهای درخواست ناقص هستند" },
        { status: 400 }
      );

    const order = await Order.findById(orderId);
    if (!order)
      return NextResponse.json({ error: "سفارش پیدا نشد" }, { status: 404 });

    const user = await User.findById(order.user);
    if (!user)
      return NextResponse.json(
        { error: "کاربر مربوطه پیدا نشد" },
        { status: 404 }
      );

    const productIds = order.items.map((item) => item.product);

    const paymentResult = await verifyPayment(Authority, order.finalPrice);

    if (paymentResult.status === "success") {
      const trackingCode = paymentResult.ref_id.toString(); // ref_id زرین‌پال به عنوان trackingCode (عدد چندرقمی)

      order.status = "completed";
      order.trackingCode = trackingCode; // ذخیره در Order
      await order.save();

      await Transaction.findOneAndUpdate(
        { authority: Authority }, // جستجو با authority
        { status: "completed", trackingCode } // ذخیره trackingCode
      );

      await Payment.findOneAndUpdate(
        { authority: Authority }, // جستجو با authority
        {
          status: "completed",
          amount: order.finalPrice,
          products: productIds,
          trackingCode, // ذخیره trackingCode
        },
        { new: true }
      );


      return NextResponse.redirect(
        `${process.env.NEXTAUTH_URL}/cart/success?ref=${trackingCode}&amount=${order.finalPrice}`
      );
    } else {
      order.status = "failed";
      await order.save();

      await Payment.findOneAndUpdate(
        { authority: Authority },
        { status: "failed" },
        { new: true }
      );

      await Transaction.findOneAndUpdate(
        { authority: Authority },
        { status: "failed" }
      );

      return NextResponse.redirect(
        `${process.env.NEXTAUTH_URL}/cart/fail`
      );
    }
  } catch (error) {
    console.error("Error in GET /api/order/verify:", error);
    return NextResponse.json(
      { error: error.message || "خطا در تایید پرداخت" },
      { status: 500 }
    );
  }
}
