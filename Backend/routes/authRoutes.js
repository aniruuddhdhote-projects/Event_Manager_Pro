import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { verifyTotp } from "../utils/totp.js";
import { sendOtp,verifyOtp, signupUser } from "../controllers/authController.js";

const router = express.Router();

/* ================= LOGIN ================= */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ message: "User not found" });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(401).json({ message: "Wrong password" });
  }

  if (user.twoFactorEnabled) {
    return res.json({ twoFARequired: true });
  }

  const token = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.json({ success: true, token });
});

/* ========== VERIFY OTP FOR LOGIN ========== */
router.post("/verify-2fa-login", async (req, res) => {
  const { email, token } = req.body;

  const user = await User.findOne({ email });
  if (!user || !user.twoFactorSecret) {
    return res.status(400).json({ message: "2FA not enabled" });
  }

  const valid = verifyTotp(token, user.twoFactorSecret);
  if (!valid) {
    return res.status(401).json({ message: "Invalid OTP" });
  }

  const jwtToken = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.json({
    success: true,
    token: jwtToken
  });
});



router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);
router.post("/signup", signupUser);

export default router;
