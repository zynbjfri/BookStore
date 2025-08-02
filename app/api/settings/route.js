import connectToDatabase from "@/app/lib/db";
import Setting from "@/models/Setting";
import { writeFile, unlink } from "fs/promises";
import { join } from "path";
import { NextResponse } from "next/server";

const MAX_SIZE = 2 * 1024 * 1024;
const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];

export async function GET() {
  try {
    await connectToDatabase();
    const setting = await Setting.findOne({});
    if (!setting) {
      return NextResponse.json({ error: "تنظیمات یافت نشد" }, { status: 404 });
    }
    return NextResponse.json(setting, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "خطا در دریافت تنظیمات" },
      { status: 500 }
    );
  }
}

export async function PUT(req) {
  try {
    const formData = await req.formData();
    const jsonData = JSON.parse(formData.get("data"));
    const file = formData.get("logo");

    if (
      jsonData.paymentMethods &&
      typeof jsonData.paymentMethods === "object"
    ) {
      for (const key of Object.keys(jsonData.paymentMethods)) {
        const val = jsonData.paymentMethods[key];
        if (val === "true") jsonData.paymentMethods[key] = true;
        else if (val === "false") jsonData.paymentMethods[key] = false;
      }
    }

    const errors = {};

    if (file instanceof Blob && file.size > 0) {
      if (file.size > MAX_SIZE) errors.logo = "حجم فایل لوگو زیاد است";
      if (!allowedTypes.includes(file.type))
        errors.logo = "فرمت فایل لوگو نامعتبر است";
    }

    if (!jsonData.siteTitle?.trim())
      errors.siteTitle = "عنوان سایت الزامی است.";
    if (!jsonData.supportEmail?.trim()) {
      errors.supportEmail = "ایمیل پشتیبانی الزامی است.";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(jsonData.supportEmail)) {
        errors.supportEmail = "فرمت ایمیل نامعتبر است.";
      }
    }

    if (!jsonData.supportPhone?.trim()) {
      errors.supportPhone = "شماره تماس الزامی است.";
    } else {
      const phoneRegex = /^[0-9+\-()\s]{7,}$/;
      if (!phoneRegex.test(jsonData.supportPhone)) {
        errors.supportPhone = "فرمت شماره تماس نامعتبر است.";
      }
    }

    if (jsonData.social && typeof jsonData.social === "object") {
      for (const [key, val] of Object.entries(jsonData.social)) {
        if (typeof val !== "string") {
          errors[`social_${key}`] = ` مقدار ${key} باید رشته باشد.`;
        }
      }
    }

    if (
      jsonData.paymentMethods &&
      typeof jsonData.paymentMethods === "object"
    ) {
      for (const [key, val] of Object.entries(jsonData.paymentMethods)) {
        if (typeof val !== "boolean") {
          errors[`paymentMethods_${key}`] = ` مقدار ${key} باید بولین باشد.`;
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json(
        { error: "مقادیر نامعتبر", details: errors },
        { status: 422 }
      );
    }

    await connectToDatabase();
    let setting = await Setting.findOne({});

    if (file instanceof Blob && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const filename = Date.now() + "-" + file.name.replaceAll(" ", "-");
      const filepath = join("public", "uploads", filename);

      if (setting?.logo) {
        try {
          await unlink(join("public", setting.logo));
        } catch {}
      }

      await writeFile(filepath, buffer);
      jsonData.logo = "/uploads/" + filename;
    }

    if (setting) {
      await Setting.updateOne({ _id: setting._id }, { $set: jsonData });
    } else {
      setting = new Setting(jsonData);
      await setting.save();
    }

    return NextResponse.json({ message: "تنظیمات ذخیره شد" }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "خطا در ذخیره تنظیمات", details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    await connectToDatabase();
    const setting = await Setting.findOne({});
    if (!setting) {
      return NextResponse.json(
        { error: "چیزی برای حذف وجود ندارد" },
        { status: 404 }
      );
    }

    if (setting.logo) {
      try {
        await unlink(join("public", setting.logo));
      } catch {}
    }

    await Setting.deleteOne({ _id: setting._id });
    return NextResponse.json({ message: "تنظیمات حذف شد" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "خطا در حذف تنظیمات" }, { status: 500 });
  }
}
