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
      order.status = "completed";
      await order.save();

      await Transaction.findOneAndUpdate(
        { trackingCode: Authority },
        { status: "completed" }
      );

      await Payment.findOneAndUpdate(
        { transactionId: Authority },
        {
          status: "completed",
          amount: order.finalPrice,
          products: productIds,
        },
        { new: true }
      );

      return NextResponse.json({
        message: "پرداخت موفقیت‌آمیز بود",
        orderId: order._id,
      });
    } else {
      order.status = "failed";
      await order.save();

      await Payment.findOneAndUpdate(
        { transactionId: Authority },
        { status: "failed" },
        { new: true }
      );

      await Transaction.findOneAndUpdate(
        { trackingCode: Authority },
        { status: "failed" }
      );

      return NextResponse.json({
        message: "پرداخت ناموفق بود. لطفاً دوباره تلاش کنید",
        orderId: order._id,
      });
    }
  } catch (error) {
    console.error("Error in GET /api/order/verify:", error);
    return NextResponse.json(
      { error: error.message || "خطا در تایید پرداخت" },
      { status: 500 }
    );
  }
}
