// app/api/order/pay/route.js
import { createPayment } from "@/lib/zarinpal";
import { NextResponse } from "next/server";

export async function POST(req) {
  const { amount, orderId } = await req.json();

  try {
    const payment = await createPayment(
      amount,
      `خرید سفارش شماره ${orderId}`,
      "http://localhost:3000/api/order/verify"
    );

    return NextResponse.json(payment);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
