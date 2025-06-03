import connectToDatabase from "@/app/lib/db";
import Otp from "@/models/Otp";
import crypto from "crypto";

export async function POST(request) {
  const { phoneNumber,type } = await request.json();
  await connectToDatabase();

  try {
    const otpCode = crypto.randomInt(100000, 999999).toString();
    await Otp.create({
      phoneNumber,
      code: otpCode,
      kind: type === "register" ? 1 : 2,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    return new Response(
      JSON.stringify({
        message: "کد تایید برای شما ارسال شد.",
      }),
      {
        status: 200,
      }
    );
  } catch (err) {
    return new Response(JSON.stringify({ message: err.message }), {
      status: 500,
    });
  }
}
