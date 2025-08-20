import crypto from "crypto";
import connectToDatabase from "@/app/lib/db";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../../auth/[...nextauth]/route";
import Cart from "@/models/Cart";

export async function POST(req) {
  try {
    await connectToDatabase();
    const session = await getServerSession({ req, ...authOptions });

    console.log("Session in POST /api/cart/merge:", session);

    if (!session || !session.user) {
      console.log("No session or user found in /api/cart/merge");
      return NextResponse.json(
        { error: "شما وارد نشده‌اید" },
        { status: 401 }
      );
    }

    if (session.user.role === "admin") {
      console.log("Admin user attempted to merge cart:", session.user.id);
      return NextResponse.json(
        { error: "ادمین‌ها نمی‌توانند سبد خرید ادغام کنند" },
        { status: 403 }
      );
    }

    const guestSessionId = req.cookies.get("guestSessionId")?.value;
    console.log("GuestSessionId:", guestSessionId);

    if (!guestSessionId) {
      console.log("No guestSessionId found");
      return NextResponse.json(
        { message: "سبد خرید موقت یافت نشد" },
        { status: 200 }
      );
    }

    const userId = session.user.id;
    console.log("UserId:", userId);

    const [guestCart, userCart] = await Promise.all([
      Cart.findOne({ guestSessionId }).populate({
        path: "items.product",
        select: "name price discountedPrice imageUrl",
      }),
      Cart.findOne({ user: userId }).populate({
        path: "items.product",
        select: "name price discountedPrice imageUrl",
      }),
    ]);

    console.log("GuestCart:", guestCart);
    console.log("UserCart:", userCart);

    if (!guestCart) {
      console.log("No guest cart found for guestSessionId:", guestSessionId);
      return NextResponse.json(
        { message: "سبد خرید موقت خالی است" },
        { status: 200 }
      );
    }

    if (guestCart) {
      guestCart.items = guestCart.items.filter((item) => item.product);
      await guestCart.save();
      console.log("Filtered invalid items in guestCart:", guestCart);
    }
    if (userCart) {
      userCart.items = userCart.items.filter((item) => item.product);
      await userCart.save();
      console.log("Filtered invalid items in userCart:", userCart);
    }

    if (!userCart) {
      console.log("Assigning guest cart to user:", userId);
      guestCart.user = userId;
      guestCart.guestSessionId = null;
      await guestCart.save();
      console.log("Updated guest cart to user cart:", guestCart);
    } else {
      const existingProductIds = userCart.items.map((item) =>
        item.product.toString()
      );
      const newItems = guestCart.items.filter(
        (item) => !existingProductIds.includes(item.product.toString())
      );

      console.log("New items to merge:", newItems);

      userCart.items.push(...newItems);
      userCart.discountPrice = Math.max(
        userCart.discountPrice || 0,
        guestCart.discountPrice || 0
      );
      await userCart.save();
      console.log("Merged items into user cart:", userCart);

      console.log("Deleting guest cart for guestSessionId:", guestSessionId);
      await Cart.deleteOne({ guestSessionId });
    }

    const updatedCart = await Cart.findOne({ user: userId }).populate({
      path: "items.product",
      select: "name price discountedPrice imageUrl",
    });
    console.log("Updated cart:", updatedCart);

    const response = NextResponse.json(updatedCart || { items: [], discountPrice: 0 });
    response.cookies.set("guestSessionId", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 0,
      path: "/",
      sameSite: "lax",
    });
    console.log("Cleared guestSessionId cookie");
    return response;
  } catch (error) {
    console.error("Error in POST /api/cart/merge:", error.message, error.stack);
    return NextResponse.json(
      { error: "خطایی در ادغام سبد خرید رخ داده است" },
      { status: 500 }
    );
  }
}