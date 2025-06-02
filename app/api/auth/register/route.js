import connectToDatabase from "@/app/lib/db";
import User from "@/models/User";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function POST(request) {
  const { email, mobile, username, firstname, lastname, password } =
    await request.json();
  await connectToDatabase();
  
  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    return new Response(JSON.stringify({ message:"این ایمیل قبلاً ثبت شده است"}), { status: 400 });
  }

  const existingPhone = await User.findOne({ phoneNumber: mobile });
  if (existingPhone) {
    return new Response(JSON.stringify({ message:"این شماره موبایل قبلاً ثبت شده است"}), {
      status: 400,
    });
  }

  const existingUsername = await User.findOne({ username });
  if (existingUsername) {
    return new Response(JSON.stringify({ message: "این نام کاربری قبلاً ثبت شده است"}), {
      status: 400,
    });
  }

  const hashedPassword = await bcrypt.hash(password, 5);

  const newUser = new User({
    email,
    phoneNumber: mobile,
    username,
    firstname,
    lastname,
    password: hashedPassword,
  });
  try {
    await newUser.save();
    return new Response(JSON.stringify({ message: "ثبت نام انجام شد" }), { status: 201 });
  } catch (err) {
    return new Response(JSON.stringify({ message: "خطا در ثبت نام" }), { status: 500 });
  }
}
