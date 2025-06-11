import connectToDatabase from "@/app/lib/db";
import Otp from "@/app/models/Otp";
import crypto from "crypto";

export default async function sendOtp(phoneNumber, type) {
  try {
    await connectToDatabase();
console.log(phoneNumber, type)
    const otpCode = crypto.randomInt(100000, 999999).toString();
    // نوع کد: 1 = ثبت‌نام، 2 = ورود، 3 = فعال‌سازی مجدد
    const kind = type === "register" ? 1 : type === "login" ? 2 : 3;
    await Otp.deleteMany({ phoneNumber, kind });
  console.log(kind)
    await Otp.create({
      phoneNumber,
      code: otpCode,
      kind,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    console.log(`✅ OTP code for ${phoneNumber}: ${otpCode}`); // اینجا برای تسته

    return { success: true, message: "کد تایید برای شما ارسال شد." };
  } catch (err) {
    console.log(err)
    return { success: false, message: err.message || "خطای سرور" };
  }
}
