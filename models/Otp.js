import mongoose from "mongoose";

const OtpSchema = new mongoose.Schema(
  {
    phoneNumber: {
      type: String,
      required: [true, "phoneNumber is required"],
      trim: true,
    },
    code: {
      type: String,
      required: [true, "code is required"],
    },
    kind: {
      type: Number,
      required: [true, "kind is required"],
      default: 1,
      enum: [1, 2,3],
      comment: "1 for register, 2 for login ,3 for activate",
    },
    expiresAt: {
      type: Date,
      required: [true, "expiresAt is required"],
    },
  },
  { timestamps: true }
);

export default mongoose.models.Otp || mongoose.model("Otp", OtpSchema);
