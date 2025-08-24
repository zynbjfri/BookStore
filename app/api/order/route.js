import connectToDatabase from "@/app/lib/db";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import Order from "@/models/Order";
import Payment from "@/models/Payment";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import { authOptions } from "../auth/[...nextauth]/route";
import { createPayment } from "@/app/lib/zarinpal";
import generateTrackingCode from "@/app/utils/generateTrackingCode"; // فایل جدید

export async function POST(req) {
  try {
    await connectToDatabase();
    const session = await getServerSession({ req, ...authOptions });
    if (!session?.user)
      return NextResponse.json(
        { error: "برای ثبت سفارش باید وارد شوید" },
        { status: 401 }
      );

    if (session.user.role === "admin")
      return NextResponse.json(
        { error: "ادمین‌ها نمی‌توانند سفارش ثبت کنند" },
        { status: 403 }
      );

    const {
      items,
      totalPrice,
      totalDiscountedPrice,
      appliedDiscount,
      paymentMethod,
    } = await req.json();

    if (!items || items.length === 0)
      return NextResponse.json(
        { error: "سبد خرید شما خالی است" },
        { status: 400 }
      );

    const cart = await Cart.findOne({ user: session.user.id }).populate({
      path: "items.product",
      select: "name price discountedPrice imageUrl fileType",
    });

    if (!cart || cart.items.length === 0)
      return NextResponse.json(
        { error: "سبد خرید شما خالی است" },
        { status: 400 }
      );

    // فیلتر محصولات حذف شده
    cart.items = cart.items.filter((item) => item.product);
    await cart.save();

    // اعتبارسنجی محصولات
    const validatedItems = await Promise.all(
      items.map(async (item) => {
        const product = await Product.findById(item.product);
        if (!product)
          throw new Error(`محصول با شناسه ${item.product} یافت نشد`);
        return {
          product: product._id,
          name: product.name,
          price: product.price,
          discountedPrice: product.discountedPrice || 0,
        };
      })
    );

    const serverTotalPrice = cart.items.reduce(
      (total, item) => total + (item.product?.price || 0),
      0
    );
    const serverTotalDiscountedPrice = cart.items.reduce(
      (total, item) => total + (item.product?.discountedPrice || 0),
      0
    );
    const serverDiscountPrice = cart.discountPrice || 0;
    const serverFinalPrice =
      serverTotalPrice - serverTotalDiscountedPrice - serverDiscountPrice;

    if (
      serverTotalPrice !== totalPrice ||
      serverTotalDiscountedPrice !== totalDiscountedPrice ||
      serverDiscountPrice !== appliedDiscount ||
      serverFinalPrice !== totalPrice - totalDiscountedPrice - appliedDiscount
    ) {
      return NextResponse.json(
        { error: "داده‌های ارسالی نامعتبر هستند" },
        { status: 400 }
      );
    }

    const isDownloadable = cart.items.every((item) =>
      ["pdf", "zip", "mp3", "wav"].includes(item.product?.fileType)
    );

    // ایجاد سفارش (trackingCode و authority در ادامه تنظیم می‌شوند)
    const newOrder = await Order.create({
      user: session.user.id,
      items: validatedItems,
      totalPrice: serverTotalPrice,
      totalDiscountedPrice: serverTotalDiscountedPrice,
      discountPrice: serverDiscountPrice,
      finalPrice: serverFinalPrice,
      status: paymentMethod === "gateway" ? "pending" : "completed",
      paymentMethod: paymentMethod === "gateway" ? "gateway" : "wallet",
      isDownloadable,
    });

    const productIds = validatedItems.map((item) => item.product);

    // --- پرداخت با کیف پول ---
    if (paymentMethod === "wallet") {
      const user = await User.findById(session.user.id);
      if (user.balance < serverFinalPrice)
        return NextResponse.json(
          { error: "موجودی کیف پول کافی نیست" },
          { status: 400 }
        );

      user.balance -= serverFinalPrice;
      await user.save();

      const trackingCode = await generateTrackingCode(); // تولید کد چندرقمی برای wallet

      await Transaction.create({
        userId: user._id,
        amount: serverFinalPrice,
        type: "walletPayment",
        status: "completed",
        trackingCode, // ذخیره کد چندرقمی
        description: `پرداخت سفارش ${newOrder._id} از کیف پول`,
      });

      await Payment.create({
        transactionId: `wallet-${newOrder._id}`,
        user: user._id,
        products: productIds,
        amount: serverFinalPrice,
        method: "wallet",
        type: "productPayment",
        status: "completed",
        trackingCode, // ذخیره کد چندرقمی
      });

      newOrder.status = "completed";
      newOrder.trackingCode = trackingCode; // ذخیره در Order
      await newOrder.save();
      // خالی کردن سبد خرید فقط بعد از موفقیت پرداخت
      await Cart.updateOne(
        { user: session.user.id },
        { $set: { items: [], discountPrice: 0 } }
      );
      return NextResponse.json({
        message: "سفارش شما با موفقیت پرداخت شد",
        orderId: newOrder._id,
        trackingCode, // نمایش به کاربر
        amount: serverFinalPrice,
        newBalance: user.balance, // موجودی جدید کیف پول
      });
    }

    // --- پرداخت با درگاه بانکی ---
    if (paymentMethod === "gateway") {
      const payment = await createPayment(
        serverFinalPrice,
        `پرداخت سفارش ${newOrder._id}`,
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/order/verify?orderId=${newOrder._id}`
      );

      await Payment.findOneAndUpdate(
        { transactionId: payment.authority },
        {
          transactionId: payment.authority, // برای zarinpal، transactionId = authority
          user: session.user.id,
          products: productIds,
          amount: serverFinalPrice,
          method: "zarinpal",
          type: "productPayment",
          status: "pending",
          authority: payment.authority, // ذخیره کد طولانی
        },
        { upsert: true, new: true }
      );

      await Transaction.findOneAndUpdate(
        { authority: payment.authority }, // جستجو با authority
        {
          userId: session.user.id,
          amount: serverFinalPrice,
          type: "productPayment",
          status: "pending",
          authority: payment.authority, // ذخیره کد طولانی
          description: `پرداخت سفارش ${newOrder._id} در انتظار تایید درگاه`,
        },
        { upsert: true, new: true }
      );

      newOrder.authority = payment.authority; // ذخیره در Order
      await newOrder.save();

      return NextResponse.json({
        message: "در حال انتقال به درگاه...",
        paymentUrl: payment.url,
        orderId: newOrder._id,
      });
    }
  } catch (error) {
    console.error("Error in POST /api/order:", error);
    return NextResponse.json(
      { error: error.message || "خطایی در ثبت سفارش رخ داده است" },
      { status: 500 }
    );
  }
}
