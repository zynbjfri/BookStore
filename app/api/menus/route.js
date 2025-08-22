// api/menus/index.js (GET, POST)

import connectToDatabase from "@/app/lib/db";
import Menu from "@/models/Menu";
import { slugify } from "@/app/utils/slugify";
import { reverseUrlSegmentsIfPersian } from "@/app/utils/urlReverse";

export async function GET(request) {
  await connectToDatabase();
  const menus = await Menu.find({}).populate("parent", "title").lean();
  return new Response(JSON.stringify(menus), { status: 200 });
}

export async function POST(req) {
  try {
    await connectToDatabase();
    const {
      title,
      url,
      type,
      order = 0,
      parent = null,
      isActive = true,
      icon,
    } = await req.json();

    let slug = slugify(title);

    // بررسی تکراری بودن slug
    let exists = await Menu.findOne({ slug });
    let counter = 1;
    while (exists) {
      slug = `${slug}-${counter++}`;
      exists = await Menu.findOne({ slug });
    }

    // ساخت URL با توجه به والد
    let finalUrl = url;
    
    if (type === "internal") {
      if (parent && parent !== "") {
        const parentMenu = await Menu.findById(parent);
        finalUrl = parentMenu ? `${parentMenu.url}/${slug}` : `/${slug}`;
      } else {
        finalUrl = `/${slug}`;
      }

      finalUrl = reverseUrlSegmentsIfPersian(finalUrl);
      console.log(finalUrl);

    }
    const parentId = parent && parent !== "" ? parent : null;

    const menu = new Menu({
      title,
      slug,
      url: finalUrl,
      type,
      order,
      parent: parentId,
      isActive,
      icon,
    });

    console.log(menu);
    await menu.save();

    return new Response(JSON.stringify(menu.toObject()), { status: 201 });
  } catch (err) {
    console.log(err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
    });
  }
}
