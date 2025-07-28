import connectToDatabase from "@/app/lib/db";
import User from "@/models/User";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

function isInvalidId(id) {
  return !mongoose.Types.ObjectId.isValid(id);
}

export async function GET(request, { params }) {
  await connectToDatabase();

  try {
    const session = await getServerSession(authOptions);
    console.log(session);
    if (!session || !session.user) {
      return new Response(JSON.stringify({ message: "Unauthorized" }), {
        status: 401,
      });
    }

    const userId = session.user.id;
    const user = await User.findOne({ _id: userId });
    console.log(user);

    if (!user) {
      return new Response(
        JSON.stringify({ message: " کاربر مورد نظر پیدا نشد" }),
        {
          status: 404,
        }
      );
    }
    return new Response(JSON.stringify(user), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ message: err.message }), {
      status: 500,
    });
  }
}
export async function PUT(request) {
  await connectToDatabase();

  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return new Response(JSON.stringify({ message: "Unauthorized" }), {
        status: 401,
      });
    }

    const userId = session.user.id;
    const { field, value } = await request.json(); // این خط مهمه!

    const user = await User.findById(userId);
    if (!user) {
      return new Response(
        JSON.stringify({ message: "کاربر یافت نشد." }),
        { status: 404 }
      );
    }

    user[field] = value;
    await user.save();

    return new Response(JSON.stringify({ message: "با موفقیت ذخیره شد." }), {
      status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({ message: error.message }), {
      status: 500,
    });
  }
}
