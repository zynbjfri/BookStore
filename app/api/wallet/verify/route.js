import { NextResponse } from "next/server";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import { verifyPayment } from "@/app/lib/zarinpal";

export async function GET(req) {
  const baseUrl = process.env.NEXTAUTH_URL; 

  const { searchParams } = new URL(req.url);
  const Authority = searchParams.get("Authority");
  const Status = searchParams.get("Status");
  const id = searchParams.get("id");

  const transaction = await Transaction.findById(id);
  if (!transaction) return NextResponse.redirect(`${baseUrl}/user/wallet/fail`);

  if (Status !== "OK") {
    transaction.status = "failed";
    await transaction.save();
    return NextResponse.redirect(`${baseUrl}/user/wallet/fail`);
  }

  const result = await verifyPayment(Authority, transaction.amount);

  if (result.status === "success") {
    transaction.status = "success";
    transaction.trackingCode = result.ref_id;
    await transaction.save();

    await User.findByIdAndUpdate(transaction.userId, {
      $inc: { balance: transaction.amount },
    });

    return NextResponse.redirect(
      `${baseUrl}/user/wallet/success?ref=${result.ref_id}&amount=${transaction.amount}`
    );
  } else {
    transaction.status = "failed";
    await transaction.save();
    return NextResponse.redirect(`${baseUrl}/user/wallet/fail`);
  }
}
