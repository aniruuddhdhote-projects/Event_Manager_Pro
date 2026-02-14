import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: String,
    email: { type: String, unique: true },
    phone: String,
    avatar: String,

    // ✅ Profile fields (Frontend se aa rahe)
    role: String,
    joiningDate: String,
    empId: String,
    department: String,
    designation: String,
    address: String,

    password: String,
    
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
