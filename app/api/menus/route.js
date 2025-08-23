// api/menus/index.js (GET, POST)

import connectToDatabase from "@/app/lib/db";
import Menu from "@/models/Menu";
import { slugify } from "@/app/utils/slugify";
import { joinUrl, reverseUrlSegmentsIfPersian } from "@/app/utils/urlReverse";

export async function GET(request) {
  await connectToDatabase();
  const menus = await Menu.find({}).populate("parent", "title").lean();
  return new Response(JSON.stringify(menus), { status: 200 });
}

export async function POST(req) {
  try {
    await connectToDatabase();
    const { title, url, type, order = 0, parent, isActive = true, icon, urlManuallyEdited } = await req.json();
    console.log('Input data:', { title, url, type, order, parent, isActive, icon, urlManuallyEdited });

    let slug = slugify(title);
    let exists = await Menu.findOne({ slug });
    let counter = 1;
    while (exists) {
      slug = `${slug}-${counter++}`;
      exists = await Menu.findOne({ slug });
    }

    let finalUrl = url?.trim() || '';
    let parentId = parent === '' || parent === undefined ? null : parent;

    if (finalUrl === '/' && (type === 'internal' || type === 'page')) {
      finalUrl = '/';
      parentId = null;
    } else {
      let childSegment = slug;
      if (finalUrl && (type === 'internal' || type === 'page') && urlManuallyEdited) {
        childSegment = finalUrl.split('/').filter(Boolean).pop() || slug;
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

      if (type !== 'external') {
        finalUrl = reverseUrlSegmentsIfPersian(finalUrl);
      }
      console.log('finalUrl:', finalUrl);
    }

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

    await menu.save();
    return new Response(JSON.stringify(menu.toObject()), { status: 201 });
  } catch (err) {
    console.error('Error in POST /api/menus:', err);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}