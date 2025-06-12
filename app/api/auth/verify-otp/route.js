import connectToDatabase from "@/app/lib/db";
import { otpRegex, phoneNumberRegex } from "@/app/utils/regex";
import Otp from "@/app/models/Otp";
import User from "@/app/models/User";
import { hashOtp } from "@/app/utils/hashOtp";

export async function POST(request) {
  await connectToDatabase();

  try {
    const { phoneNumber, otpCode, type } = await request.json();
    const validTypes = ["register", "login", "activate"];

    if (!validTypes.includes(type)) {
      return Response.json(
        { message: "نوع درخواست نامعتبر است" },
        { status: 400 }
      );
    }

    if (!phoneNumber.trim() || !otpCode.trim() || !type.trim()) {
      return Response.json(
        { message: "اطلاعات ارسالی ناقص است" },
        { status: 400 }
      );
    }
    if (
      !phoneNumberRegex.test(phoneNumber.trim()) ||
      !otpRegex.test(otpCode.trim())
    ) {
      return Response.json(
        { message: "اطلاعات ارسالی نامعتبر است" },
        { status: 400 }
      );
    }

    const hashedOtp = hashOtp(otpCode);
    const otp = await Otp.findOne({ phoneNumber, code: hashedOtp });

    if (!otp || otp.expiresAt < new Date()) {
      return Response.json(
        { message: "کد وارد شده نامعتبر یا منقضی شده است." },
        { status: 400 }
      );
    }

    // فعال‌سازی
    const result = await User.findOneAndUpdate(
      { phoneNumber },
      { isActive: true }
    );
    if (!result) {
      return Response.json({ message: "کاربر یافت نشد" }, { status: 404 });
    }
    // await Otp.deleteOne({ _id: otp._id });

    return new Response(JSON.stringify({ message: "کد تایید شد ." }), {
      status: 200,
    });
  } catch (err) {
    console.error("Verify OTP Error:", err);
    return new Response(JSON.stringify({ message: "خطا در تایید کد" }), {
      status: 500,
    });
  }
}
