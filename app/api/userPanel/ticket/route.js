import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import connectToDatabase from "@/app/lib/db";
import Ticket from "@/models/Ticket";

export async function GET(params) {
  await connectToDatabase();

  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return new Response(JSON.stringify({ message: "Unauthorized" }), {
        status: 401,
      });
    }

    const userId = session.user.id;
    const tickets = await Ticket.find({ user: userId }).sort({ updatedAt: -1 });

    if (!tickets) {
      return new Response(JSON.stringify({ message: "تیکتی یافت نشد" }), {
        status: 401,
      });
    }
    return new Response(JSON.stringify(tickets), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ message: err.message }), {
      status: 500,
    });
  }
}
