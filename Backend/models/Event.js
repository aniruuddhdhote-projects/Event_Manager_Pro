import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    startTime: String,
    endTime: String,
    type: {
      type: String,
      default: "General Event",
    },
    notes: String,
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);