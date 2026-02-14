import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema({
  empId: String,
  name: String,
  email: String,
  mobile: String,
  role: String,
  joiningDate: Date,

  probationMonths: {
    type: Number,
    default: 6,
  },

  leaves: [
    {
      status: { type: String, required: true }, // Sick Leave / Casual / Annual / Other
      fromDate: { type: Date, required: true },
      reason: { type: String, default: "" },
    },
  ],

  probationEndDate: Date,
});

export default mongoose.model("Employee", employeeSchema);
