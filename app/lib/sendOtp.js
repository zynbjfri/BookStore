import connectToDatabase from "@/app/lib/db";
import Otp from "@/app/models/Otp";
import crypto from "crypto";
import { hashOtp } from "../utils/hashOtp";
import User from "../models/User";
import { sendSms } from "./melipayamak";

const otpRequests = new Map();

export default async function sendOtp(phoneNumber, type) {
  try {
    await connectToDatabase();
    // نوع کد: 1 = ثبت‌نام، 2 = ورود، 3 = فعال‌سازی مجدد
    const kind = type === "register" ? 1 : type === "login" ? 2 : 3;
    // ✅ فقط در حالت login بررسی وجود کاربر
    if (type === "login") {
      const existingUser = await User.findOne({ phoneNumber });
      if (!existingUser) {
        return {
          success: false,
          message: "اگر حسابی با این شماره وجود داشته باشد، کد ارسال خواهد شد.",
        };
      }
    }
    const now = Date.now();
    const lastSent = otpRequests.get(phoneNumber);

    //  Limit sending OTP every 60 seconds per phone number
    if (lastSent && now - lastSent < 120 * 1000) {
      return {
        success: false,
        message: "لطفاً کمی صبر کنید و دوباره تلاش کنید.",
      };
    }
    otpRequests.set(phoneNumber, now);

    const otpCode = crypto.randomInt(100000, 999999).toString();
    const hashedOtp = hashOtp(otpCode);

    await Otp.findOneAndUpdate(
      { phoneNumber, kind },
      {
        code: hashedOtp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
      { upsert: true }
    );

    console.log(`✅ OTP code for ${phoneNumber}: ${otpCode}`); // اینجا برای تسته
    await sendSms(phoneNumber, `کد تایید شما: ${otpCode}`);

    return { success: true, message: "کد تایید برای شما ارسال شد." };
  } catch (err) {
    console.error("❌ Error in sendOtp:", err); // این خطو اضافه کن
    return { success: false, message: err.message || "خطای سرور" };
  }
}
