import Transaction from "@/models/Transaction";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { createPayment } from "@/app/lib/zarinpal";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { amount } = await req.json();
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return new Response(JSON.stringify({ message: "Unauthorized" }), {
        status: 401,
      });
    }

    const newTransaction = await Transaction.create({
      userId: session.user.id,
      amount,
      type: "charge",
      status: "pending",
    });

    const payment = await createPayment(
      amount,
      `شارژ کیف پول - تراکنش ${newTransaction._id}`,
      `http://localhost:3000/api/wallet/verify?id=${newTransaction._id}`
    );

    return NextResponse.json(payment);

  } catch (err) {
    console.error("Charge API Error:", err);
    return new Response(JSON.stringify({ message: err.message }), { status: 500 });
  }
}
