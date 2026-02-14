import express from "express";
import User from "../models/User.js";

const router = express.Router();

// ✅ Admin email fix (only backend side)
// (Frontend me hardcode nahi)
const ADMIN_EMAIL = "admin@eventmanager.com";

// ✅ GET Admin Profile
router.get("/admin", async (req, res) => {
  try {
    const user = await User.findOne({ email: ADMIN_EMAIL }).select(
      "fullName email phone role joiningDate empId department designation address avatar twoFactorEnabled"
    );

    if (!user) {
      return res.status(404).json({ message: "Admin user not found" });
    }

    res.json({ user });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ UPDATE Admin Profile
router.put("/admin", async (req, res) => {
  try {
    const {
      fullName,
      phone,
      role,
      joiningDate,
      empId,
      department,
      designation,
      address,
    } = req.body;

    const updatedUser = await User.findOneAndUpdate(
      { email: ADMIN_EMAIL },
      {
        $set: {
          fullName,
          phone,
          role,
          joiningDate,
          empId,
          department,
          designation,
          address,
        },
      },
      { new: true }
    ).select(
      "fullName email phone role joiningDate empId department designation address avatar twoFactorEnabled"
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "Admin user not found" });
    }

    res.json({ success: true, user: updatedUser });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Update failed" });
  }
});

export default router;
