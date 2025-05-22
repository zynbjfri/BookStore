import mongoose from "mongoose";
const CategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: [2, 'نام دسته‌بندی باید حداقل ۲ کاراکتر باشد'],
    maxlength: [100, 'نام دسته‌بندی نمی‌تواند بیش از ۱۰۰ کاراکتر باشد']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export default mongoose.models.Category ||
  mongoose.model("Category", CategorySchema);
 
