import mongoose from "mongoose";

const socialSchema = new mongoose.Schema({
  instagram: { type: String, default: "" },
  telegram: { type: String, default: "" },
  whatsapp: { type: String, default: "" },
});

const paymentMethodsSchema = new mongoose.Schema({
  gateway: { type: Boolean, default: true },
  wallet: { type: Boolean, default: false },
  bank: { type: Boolean, default: false },
});

const settingSchema = new mongoose.Schema(
  {
    logo: { type: String, default: "" },
    siteTitle: { type: String, default: "سایت من" },
    supportEmail: { type: String, default: "support@example.com" },
    supportPhone: { type: String, default: "09121234567" },
    social: { type: socialSchema, default: () => ({}) },
    paymentMethods: { type: paymentMethodsSchema, default: () => ({}) },
    about: { type: String, default: "" },
    rules: { type: String, default: "" },
    contact: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Setting ||
  mongoose.model("Setting", settingSchema);
