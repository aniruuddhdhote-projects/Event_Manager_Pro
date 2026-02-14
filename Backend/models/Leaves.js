import mongoose from "mongoose";

const LeaveSchema = new mongoose.Schema(
  {
    empId: { type: String, required: true },
    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    reason: { type: String, required: true },
    status: { type: String, default: "Pending" },
  },
  { timestamps: true }
);

export default mongoose.model("Leave", LeaveSchema);
