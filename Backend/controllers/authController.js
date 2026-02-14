import User from "../models/User.js";
import Otp from "../models/otp.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import transporter from "../config/mailer.js";

// ✅ SEND OTP
export const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) return res.status(400).json({ message: "Email required" });

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    // ✅ Save OTP in DB
    await Otp.findOneAndUpdate(
      { email },
      { email, otp: otpCode, createdAt: new Date() },
      { upsert: true, new: true }
    );

    // ✅ Email format
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Your OTP for Signup",
      html: `
        <div style="font-family: Arial; padding: 10px;">
          <h2 style="color: #0b66ff;">OTP Verification</h2>
          <p>Your OTP is:</p>
          <h1 style="letter-spacing: 2px;">${otpCode}</h1>
          <p>This OTP is valid for 5 minutes.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return res.status(200).json({ message: "OTP sent successfully ✅" });
  } catch (error) {
    console.log("Send OTP error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// ✅ VERIFY OTP
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp)
      return res.status(400).json({ message: "Email and OTP required" });

    const otpData = await Otp.findOne({ email });

    if (!otpData)
      return res.status(400).json({ message: "OTP expired or not found" });

    if (otpData.otp !== otp)
      return res.status(400).json({ message: "Invalid OTP" });

    await Otp.deleteOne({ email });

    return res.status(200).json({ message: "OTP verified ✅" });
  } catch (error) {
    console.log("Verify OTP error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// ✅ SIGNUP
export const signupUser = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET || "SECRET_KEY",
      { expiresIn: "7d" }
    );

    return res.status(201).json({
      message: "Signup successful ✅",
      token,
      user,
    });
  } catch (error) {
    console.log("Signup error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
