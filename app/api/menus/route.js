import connectToDatabase from "@/app/lib/db";
import Menu from "@/models/Menu";

export async function GET(request) {
  await connectToDatabase();
  const menus = await Menu.find({});
  return new Response(JSON.stringify(menus), { status: 200 });
}

export async function POST(request) {
  await connectToDatabase();

  try {
    const {
      title,
      url,
      type = "internal",
      order = 0,
      parent = null,
      isActive = true,
    } = await request.json();

    // validation
    if (!title?.trim() || title.trim().length < 3 || title.trim().length > 30) {
      return new Response(
        JSON.stringify({ message: "عنوان باید ۳ تا ۳۰ کاراکتر باشد." }),
        { status: 400 }
      );
    }

    if (!url?.trim()) {
      return new Response(
        JSON.stringify({ message: "آدرس لینک الزامی است." }),
        { status: 400 }
      );
    }

    const validTypes = ["internal", "external", "page"];
    if (!validTypes.includes(type)) {
      return new Response(JSON.stringify({ message: "نوع لینک معتبر نیست." }), {
        status: 400,
      });
    }

    const newMenu = await Menu.create({
      title: title.trim(),
      url: url.trim(),
      type,
      order: Number(order) || 0,
      parent: parent || null,
      isActive: Boolean(isActive),
    });

    return new Response(JSON.stringify(newMenu), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("menus error →", err);
    return new Response(
      JSON.stringify({ message: "خطای سرور در افزودن منو" }),
      { status: 500 }
    );
  }
}
