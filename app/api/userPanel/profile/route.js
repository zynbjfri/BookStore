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

// export async function PUT(request, { params }) {
//   await connectToDatabase();
//   const { id } = params;

//   try {
//     if (isInvalidId(id)) {
//       return new Response(JSON.stringify({ message: "شناسه نامعتبر است" }), {
//         status: 400,
//       });
//     }
//     const {
//       title,
//       url,
//       type = "internal",
//       order = 0,
//       parent = null,
//       isActive = true,
//     } = await request.json();

//     // validation
//     if (!title?.trim() || title.trim().length < 3 || title.trim().length > 30) {
//       return new Response(
//         JSON.stringify({ message: "عنوان باید ۳ تا ۳۰ کاراکتر باشد." }),
//         { status: 400 }
//       );
//     }

//     if (!url?.trim()) {
//       return new Response(
//         JSON.stringify({ message: "آدرس لینک الزامی است." }),
//         { status: 400 }
//       );
//     }

//     const validTypes = ["internal", "external", "page"];
//     if (!validTypes.includes(type)) {
//       return new Response(JSON.stringify({ message: "نوع لینک معتبر نیست." }), {
//         status: 400,
//       });
//     }

//     const updatedMenu = await Menu.findByIdAndUpdate(
//       id,
//       {
//         title: title.trim(),
//         url: url.trim(),
//         type,
//         order: Number(order) || 0,
//         parent: parent || null,
//         isActive: Boolean(isActive),
//       },
//       {
//         new: true,
//       }
//     );
//     return new Response(JSON.stringify(updatedMenu), { status: 200 });
//   } catch (error) {
//     return new Response(JSON.stringify({ message: error.message }), {
//       status: 500,
//     });
//   }
// }
