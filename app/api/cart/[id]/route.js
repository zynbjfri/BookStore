import { NextResponse } from "next/server";
import connectToDatabase from "@/app/lib/db";
import Cart from "@/models/Cart";

export async function DELETE(req, { params }) {
  try {
    await connectToDatabase();
    const { id } = params; // productId

    // اینجا کاربر رو شناسایی کن (session, token, ...)
    const userId = "userId-test"; // این رو با سیستم لاگین خودت جایگزین کن

    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
      return NextResponse.json(
        { message: "سبد خرید یافت نشد" },
        { status: 404 }
      );
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === id
    );

    if (itemIndex === -1) {
      return NextResponse.json(
        { message: "محصول در سبد خرید یافت نشد" },
        { status: 404 }
      );
    }

    // اگر تعداد بیشتر از 1 بود، یکی کم کن
    if (cart.items[itemIndex].quantity > 1) {
      cart.items[itemIndex].quantity -= 1;
    } else {
      // در غیر این صورت کل محصول حذف شود
      cart.items.splice(itemIndex, 1);
    }

    await cart.save();

    return NextResponse.json(cart, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "مشکلی در حذف یک عدد از محصول پیش آمد" },
      { status: 500 }
    );
  }
}
