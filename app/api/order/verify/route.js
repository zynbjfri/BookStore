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

    const { Authority, Status, orderId } = Object.fromEntries(new URL(req.url).searchParams);

    if (!Authority || !Status || !orderId) {
      return NextResponse.json({ error: "پارامترهای درخواست ناقص هستند" }, { status: 400 });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return NextResponse.json({ error: "سفارش پیدا نشد" }, { status: 404 });
    }

    const user = await User.findById(order.user);
    if (!user) {
      return NextResponse.json({ error: "کاربر مربوطه پیدا نشد" }, { status: 404 });
    }

    // بررسی وضعیت پرداخت از درگاه
    const paymentResult = await verifyPayment(Authority, order.finalPrice);

    if (paymentResult.success) {
      // به‌روزرسانی وضعیت سفارش
      order.status = "paid";
      await order.save();

      // ثبت تراکنش
      await Transaction.create({
        userId: user._id,
        amount: order.finalPrice,
        type: "gatewayPayment",
        status: "success",
        description: `پرداخت موفق سفارش ${order._id} از طریق درگاه`,
      });

      // ثبت پرداخت
      await Payment.create({
        transactionId: Authority,
        user: user._id,
        amount: order.finalPrice,
        method: "zarinpal",
        type: "product",
        status: "paid",
      });

      return NextResponse.json({
        message: "پرداخت موفقیت‌آمیز بود",
        orderId: order._id,
      });
    } else {
      // پرداخت ناموفق
      await Payment.create({
        transactionId: Authority,
        user: user._id,
        amount: order.finalPrice,
        method: "zarinpal",
        type: "product",
        status: "failed",
      });

      return NextResponse.json({
        message: "پرداخت ناموفق بود. لطفاً دوباره تلاش کنید",
        orderId: order._id,
      });
    }
  } catch (error) {
    console.error("Error in GET /api/payment/callback:", error);
    return NextResponse.json({ error: error.message || "خطا در تایید پرداخت" }, { status: 500 });
  }
}
