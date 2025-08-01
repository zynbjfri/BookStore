import connectToDatabase from "@/app/lib/db";
import Ticket from "@/models/Ticket";
import User from "@/models/User";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await connectToDatabase();

    let tickets = await Ticket.find().populate("user", "firstname lastname");

    tickets = tickets.map((ticket) => {
      const obj = ticket.toObject();
      if (obj.adminReply && obj.adminReply.trim().length > 0) {
        obj.status = "پاسخ داده شده";
      }
      return obj;
    });

    const sorted = tickets.sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );
    return NextResponse.json(sorted);
  } catch (error) {
    return NextResponse.json(
      {
        message: "خطا در دریافت تیکت‌ها",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    await connectToDatabase();

    const body = await req.json();
    let { title, user, message, status, adminReply } = body;

    const errors = {};

    if (!title?.trim()) errors.title = "عنوان الزامی است.";
    if (!user?.trim()) errors.user = "شناسه کاربر الزامی است.";
    if (!message?.trim()) errors.message = "متن پیام نباید خالی باشد.";
    if (!status) {
      status = "در انتظار پاسخ";
    }
    if (!status?.trim()) errors.status = "وضعیت الزامی است.";
    if (adminReply?.trim() && status !== "بسته شده") {
      status = "پاسخ داده شده";
    }

    if (!adminReply || adminReply.trim().length < 3)
      errors.adminReply = "پاسخ ادمین باید حداقل ۳ کاراکتر داشته باشد.";

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    const userDoc = await User.findById(user);
    if (!userDoc) {
      return NextResponse.json(
        { errors: { user: "کاربر یافت نشد." } },
        { status: 400 }
      );
    }

    const newTicket = await Ticket.create({
      title: title.trim(),
      user: userDoc._id,
      message: message.trim(),
      status: status.trim(),
      adminReply: adminReply.trim(),
    });

    return NextResponse.json(newTicket, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      {
        message: "خطا در ذخیره‌سازی تیکت",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
