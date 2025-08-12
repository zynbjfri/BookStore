import connectToDatabase from "@/app/lib/db";
import Ticket from "@/models/Ticket";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

await connectToDatabase();

export async function GET(_, { params }) {
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { message: "شناسه نامعتبر است." },
      { status: 400 }
    );
  }

  try {
    const ticket = await Ticket.findById(id).populate(
      "user",
      "firstname lastname"
    );
    if (!ticket) {
      return NextResponse.json({ message: "تیکت پیدا نشد." }, { status: 404 });
    }

    const obj = ticket.toObject();
    if (
      obj.adminReply &&
      obj.adminReply.trim().length > 0 &&
      obj.status !== "بسته شده"
    ) {
      obj.status = "پاسخ داده شده";
    }

    return NextResponse.json(obj);
  } catch (error) {
    return NextResponse.json(
      { message: "خطا در دریافت تیکت", error: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(req, { params }) {
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { message: "شناسه نامعتبر است." },
      { status: 400 }
    );
  }

  try {
    const body = await req.json();
    const updates = {};
    const errors = {};

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        errors.title = "عنوان نمی‌تواند خالی باشد.";
      } else {
        updates.title = body.title.trim();
      }
    }

    if (body.message !== undefined) {
      if (typeof body.message !== "string" || !body.message.trim()) {
        errors.message = "متن پیام نمی‌تواند خالی باشد.";
      } else {
        updates.message = body.message.trim();
      }
    }

    if (body.user !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(body.user)) {
        errors.user = "شناسه کاربر نامعتبر است.";
      } else {
        updates.user = body.user;
      }
    }

    if (body.status !== undefined) {
      const allowedStatuses = ["در انتظار پاسخ", "پاسخ داده شده", "بسته شده"];
      if (!allowedStatuses.includes(body.status)) {
        errors.status = "وضعیت وارد شده نامعتبر است.";
      } else {
        updates.status = body.status;
      }
    }

    if (body.adminReply !== undefined) {
      if (
        typeof body.adminReply !== "string" ||
        body.adminReply.trim().length < 3
      ) {
        errors.adminReply = "پاسخ ادمین باید حداقل ۳ کاراکتر باشد.";
      } else {
        updates.adminReply = body.adminReply.trim();
      }
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    const updatedTicket = await Ticket.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).populate("user", "firstname lastname");

    if (!updatedTicket) {
      return NextResponse.json({ message: "تیکت پیدا نشد." }, { status: 404 });
    }

    const obj = updatedTicket.toObject();
    if (
      obj.adminReply &&
      obj.adminReply.trim().length > 0 &&
      obj.status !== "بسته شده"
    ) {
      obj.status = "پاسخ داده شده";
    }

    return NextResponse.json(obj);
  } catch (error) {
    return NextResponse.json(
      { message: "خطا در بروزرسانی تیکت", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(_, { params }) {
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { message: "شناسه نامعتبر است." },
      { status: 400 }
    );
  }

  try {
    const deletedTicket = await Ticket.findByIdAndDelete(id);
    if (!deletedTicket) {
      return NextResponse.json({ message: "تیکت پیدا نشد." }, { status: 404 });
    }

    return NextResponse.json({ message: "تیکت با موفقیت حذف شد." });
  } catch (error) {
    return NextResponse.json(
      { message: "خطا در حذف تیکت", error: error.message },
      { status: 500 }
    );
  }
}
