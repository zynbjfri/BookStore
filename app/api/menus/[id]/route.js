import connectToDatabase from "@/app/lib/db";
import Menu from "@/models/Menu";
import mongoose from "mongoose";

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
    const menu = await Menu.findById(id);

    if (!menu) {
      return new Response(
        JSON.stringify({ message: "دسته بندی مورد نظر پیدا نشد" }),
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

export async function DELETE(request, { params }) {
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
  } catch (error) {
    return new Response(JSON.stringify({ message: error.message }), {
      status: 500,
    });
  }
}
