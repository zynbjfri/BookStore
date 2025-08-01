import moment from "moment-jalaali";
import mongoose from "mongoose";

const TicketSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    adminReply: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["در انتظار پاسخ", "پاسخ داده شده", "بسته شده"],
      default: "در انتظار پاسخ",
    },
    createdAtShamsi: {
      type: String,
      default: () => moment().locale("fa").format("jYYYY/jMM/jDD HH:mm"),
    },
  },
  { timestamps: true }
);

export default mongoose.models.Ticket || mongoose.model("Ticket", TicketSchema);
