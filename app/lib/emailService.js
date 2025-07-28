import nodemailer from "nodemailer";

export default async function emailServices(email, smsMessage) {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.googlemail.com",
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "فعال سازی اکانت",
    html: `<p>کد تایید شما: <strong>${smsMessage}</strong></p>`,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("ایمیل ارسال شد");
  } catch (error) {
      console.error("❌ Email Send Error:", error);  // 👈 لاگ خطای واقعی

    throw new Error("خطا در ارسال ایمیل");
  }
}
