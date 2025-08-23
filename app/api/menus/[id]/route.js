// api/menus/[id].js (GET, PUT, DELETE)

import connectToDatabase from "@/app/lib/db";
import Menu from "@/models/Menu";
import mongoose from "mongoose";
import { slugify } from "@/app/utils/slugify";
import { joinUrl, reverseUrlSegmentsIfPersian } from "@/app/utils/urlReverse";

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
      return new Response(JSON.stringify({ message: "شناسه نامعتبر است" }), { status: 400 });
    }

    const body = await req.json();
    console.log('Input data:', body);
    const updateData = { ...body };

    let slug = slugify(body.title || updateData.title);
    let exists = await Menu.findOne({ slug, _id: { $ne: id } });
    let counter = 1;
    while (exists) {
      slug = `${slug}-${counter++}`;
      exists = await Menu.findOne({ slug, _id: { $ne: id } });
    }
    updateData.slug = slug;

    let finalUrl;
    let parentId = body.parent === '' || body.parent === undefined ? null : body.parent;

    if (body.url?.trim() === '/' && (body.type === 'internal' || body.type === 'page')) {
      finalUrl = '/';
      parentId = null;
    } else {
      // همیشه از slug به‌عنوان childSegment استفاده کن، مگر اینکه URL دستی معتبر باشد
      let childSegment = slug;
      if (body.url?.trim() && (body.type === 'internal' || body.type === 'page') && body.urlManuallyEdited) {
        childSegment = body.url.trim().split('/').filter(Boolean).pop() || slug;
      }
      finalUrl = `/${childSegment}`;

      if (parentId) {
        const parentMenu = await Menu.findById(parentId);
        if (parentMenu) {
          const logicalParentUrl = reverseUrlSegmentsIfPersian(parentMenu.url);
          console.log('logicalParentUrl:', logicalParentUrl);
          finalUrl = joinUrl(logicalParentUrl, childSegment);
          console.log('after joinUrl:', finalUrl);
        } else {
          console.log('Parent menu not found for ID:', parentId);
          parentId = null;
        }
      }

      if (body.type !== 'external') {
        finalUrl = reverseUrlSegmentsIfPersian(finalUrl);
      }
      console.log('finalUrl:', finalUrl);
    }

    updateData.url = finalUrl;
    updateData.parent = parentId;

    const menu = await Menu.findByIdAndUpdate(id, updateData, { new: true });
    return new Response(JSON.stringify(menu.toObject()), { status: 200 });
  } catch (err) {
    console.error('Error in PUT /api/menus/[id]:', err);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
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
    console.log(err)
    return new Response(JSON.stringify({ message: err.message }), {
      status: 500,
    });
  }
}
