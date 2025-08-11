import connectToDatabase from "@/app/lib/db";
import Ticket from "@/models/Ticket";
import User from "@/models/User";

export async function GET() {
  try {
    await connectToDatabase();

    const tickets = await Ticket.find()
      .populate("user", "firstname lastname")
      .sort({ createdAt: -1 });

    return new Response(JSON.stringify(tickets), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ message: err.message }), {
      status: 500,
    });
  }
}

