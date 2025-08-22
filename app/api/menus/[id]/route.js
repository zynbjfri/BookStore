// api/menus/[id].js (GET, PUT, DELETE)

import connectToDatabase from "@/app/lib/db";
import Menu from "@/models/Menu";
import mongoose from "mongoose";
import { slugify } from "@/app/utils/slugify";
import { reverseUrlSegmentsIfPersian } from "@/app/utils/urlReverse";

function isInvalidId(id) {
  return !mongoose.Types.ObjectId.isValid(id);
}

export async function GET(request, { params }) {
  await connectToDatabase();
  try {
    const { id } = params;
    if (isInvalidId(id)) {
      return new Response(JSON.stringify({ message: "شناسه نامعتبر است" }), {
        status: 400,
      });
    }

    const menu = await Menu.findById(id).populate("parent", "title");
    if (!menu) {
      return new Response(
        JSON.stringify({ message: "منو مورد نظر پیدا نشد" }),
        { status: 404 }
      );
    }

    return new Response(JSON.stringify(menu), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ message: err.message }), {
      status: 500,
    });
  }
}

export async function PUT(req, { params }) {
  try {
    await connectToDatabase();
    const { id } = params;
    if (isInvalidId(id)) {
      return new Response(JSON.stringify({ message: "شناسه نامعتبر است" }), {
        status: 400,
      });
    }

    const body = await req.json();
    const updateData = { ...body };

    if (body.title || body.type || body.parent) {
      // آپدیت slug اگر عنوان تغییر کرد
      let slug = slugify(body.title || updateData.title);
      // بررسی تکراری بودن slug
      let exists = await Menu.findOne({ slug, _id: { $ne: id } });
      let counter = 1;

      while (exists) {
        slug = `${slug}-${counter++}`;
        exists = await Menu.findOne({ slug, _id: { $ne: id } });
      }
      const finalSlug = slug;
      updateData.slug = finalSlug;

      // ساخت URL فقط اگر type internal یا page باشه
      if (updateData.type === "internal" || updateData.type === "page") {
        if (!updateData.url || updateData.url === `/${slug}`) {
          if (updateData.parent && updateData.parent !== "") {
            const parentMenu = await Menu.findById(updateData.parent);
            updateData.url = parentMenu ? `${parentMenu.url}/${slug}` : `/${slug}`;
          } else {
            updateData.url = `/${slug}`;
          }
          updateData.url = reverseUrlSegmentsIfPersian(updateData.url);
        }
      }

      updateData.parent = updateData.parent || null;

    }

    const menu = await Menu.findByIdAndUpdate(id, updateData, { new: true });
    return new Response(JSON.stringify(menu.toObject()), { status: 201 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
    });
  }
}

export async function DELETE(req, { params }) {
  await connectToDatabase();
  try {
    const { id } = params;
    if (isInvalidId(id)) {
      return new Response(JSON.stringify({ message: "شناسه نامعتبر است" }), {
        status: 400,
      });
    }

    await Menu.findByIdAndDelete(id);
    return new Response(null, { status: 204 });
  } catch (err) {
    return new Response(JSON.stringify({ message: err.message }), {
      status: 500,
    });
  }
}
