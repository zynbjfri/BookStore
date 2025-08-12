import connectToDatabase from "@/app/lib/db";
import Menu from "@/models/Menu";
import mongoose from "mongoose";

function isInvalidId(id) {
  return !mongoose.Types.ObjectId.isValid(id);
}

export async function GET(request, {params}) {
  await connectToDatabase();
  try {
    const { id } =await params;
    if (isInvalidId(id)) {
      return new Response(JSON.stringify({ message: "شناسه نامعتبر است" }), {
        status: 400,
      });
    }
    const menu = await Menu.findById(id);

    if (!menu) {
      return new Response(
        JSON.stringify({ message: " منو مورد نظر پیدا نشد" }),
        {
          status: 404,
        }
      );
    }
    return new Response(JSON.stringify(menu), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ message: err.message }), {
      status: 500,
    });
  }
}

export async function DELETE(request, {params}) {
  await connectToDatabase();
  const { id } =await params;

  try {
    if (isInvalidId(id)) {
      return new Response(JSON.stringify({ message: "شناسه نامعتبر است" }), {
        status: 400,
      });
    }
    await Menu.findByIdAndDelete(id);
    return new Response(null, { status: 204 });
  } catch (error) {
    return new Response(JSON.stringify({ message: error.message }), {
      status: 500,
    });
  }
}

export async function PUT(request, {params}) {
  await connectToDatabase();
  const { id } =await params;

  try {
    if (isInvalidId(id)) {
      return new Response(JSON.stringify({ message: "شناسه نامعتبر است" }), {
        status: 400,
      });
    }
    const {
      title,
      url,
      type = "internal",
      order = 0,
      parent = null,
      isActive = true,
      icon = "",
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
    if (icon && typeof icon !== "string") {
      return new Response(
        JSON.stringify({ message: "آیکون باید رشته باشد." }),
        { status: 400 }
      );
    }

    const validTypes = ["internal", "external", "page"];
    if (!validTypes.includes(type)) {
      return new Response(JSON.stringify({ message: "نوع لینک معتبر نیست." }), {
        status: 400,
      });
    }

    const updatedMenu = await Menu.findByIdAndUpdate(
      id,
      {
        title: title.trim(),
        url: encodeURI(url.trim()),
        type,
        order: Number(order) || 0,
        parent: parent || null,
        isActive: Boolean(isActive),
        icon: icon.trim(), 
      },
      {
        new: true,
      }
    );
    return new Response(JSON.stringify(updatedMenu), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ message: error.message }), {
      status: 500,
    });
  }
}
