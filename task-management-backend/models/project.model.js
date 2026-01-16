import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    // 🏷️ Basic project details
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    deadline: {
      type: Date,
      required: [true, "Project deadline is required"],
    },

    // 👤 Project ownership & members
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",            // ✅ who created the project
      required: true,
    },

    teamMembers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",          // ✅ users added by the owner
      },
    ],

    // 📊 Project metadata
    status: {
      type: String,
      enum: ["Active", "Completed", "On Hold"],
      default: "Active",
    },

    completionPercentage: {
      type: Number,
      default: 0,             // will be updated based on completed tasks
    },

    // 📅 Optional — automatic tracking
  },
  { timestamps: true }
);

// Optional helper: calculate completion %
projectSchema.methods.updateCompletion = async function () {
  const Task = mongoose.model("Task");
  const total = await Task.countDocuments({ project: this._id });
  const completed = await Task.countDocuments({
    project: this._id,
    status: "Completed",
  });

  this.completionPercentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  await this.save();
};

export default mongoose.model("Project", projectSchema);