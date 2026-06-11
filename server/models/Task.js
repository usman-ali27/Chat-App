import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    completed: { type: Boolean, default: false },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    attachment: { type: String, default: null },
  },
  {
    timestamps: true,
    // 💡 ADD THIS EXACT BLOCK HERE:
    // This forces Mongoose to run your virtual get() functions when sending data to Express
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// 📎 Your virtual field logic remains exactly the same below it
taskSchema.virtual("attachmentUrl").get(function () {
  if (!this.attachment) return null;

  const baseUrl = process.env.BACKEND_URL || "http://localhost:5000";
  
  return `${baseUrl}/${this.attachment.replace(/\\/g, "/")}`;
});

taskSchema.index({ user: 1, completed: 1 });

const Task = mongoose.model("Task", taskSchema);
export default Task;