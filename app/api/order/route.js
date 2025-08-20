import connectToDatabase from "@/app/lib/db";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../../auth/[...nextauth]/route";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import Order from "@/models/Order";

export async function POST(req) {
  try {
    await connectToDatabase();
    const session = await getServerSession({ req, ...authOptions });

    if (!session?.user) {
      return NextResponse.json(
        { error: "برای ثبت سفارش باید وارد شوید" },
        { status: 401 }
      );
    }

    if (session.user.role === "admin") {
      return NextResponse.json(
        { error: "ادمین‌ها نمی‌توانند سفارش ثبت کنند" },
        { status: 403 }
      );
    }

    const { items, totalPrice, totalDiscountedPrice, appliedDiscount } =
      await req.json();

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: "سبد خرید شما خالی است" },
        { status: 400 }
      );
    }

    const cart = await Cart.findOne({ user: session.user.id }).populate({
      path: "items.product",
      select: "name price discountedPrice imageUrl fileType",
    });
    if (!cart || cart.items.length === 0) {
      return NextResponse.json(
        { error: "سبد خرید شما خالی است" },
        { status: 400 }
      );
    }

    if (cart) {
      cart.items = cart.items.filter((item) => item.product);
      await cart.save();
    }

    const validatedItems = await Promise.all(
      items.map(async (item) => {
        const product = await Product.findById(item.product);
        if (!product) {
          throw new Error(`محصول با شناسه ${item.product} یافت نشد`);
        }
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

    const newOrder = await Order.create({
      user: session.user.id,
      items: validatedItems,
      totalPrice: serverTotalPrice,
      totalDiscountedPrice: serverTotalDiscountedPrice,
      discountPrice: serverDiscountPrice,
      finalPrice: serverFinalPrice,
      status: "در انتظار",
      paymentMethod: "درگاه بانکی",
      isDownloadable,
    });

    await Cart.updateOne(
      { user: session.user.id },
      { $set: { items: [], discountPrice: 0 } }
    );

    return NextResponse.json({
      message: "سفارش شما با موفقیت ثبت شد",
      orderId: newOrder._id,
    });
  } catch (error) {
    console.error("Error in POST /api/order:", error.message, error.stack);
    return NextResponse.json(
      { error: error.message || "خطایی در ثبت سفارش رخ داده است" },
      { status: 500 }
    );
  }
}