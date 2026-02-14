import express from "express";
import Employee from "../models/Employee.js";

const router = express.Router();

router.get("/:id", async (req, res) => {
  try {
    const member = await Employee.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }
    res.json(member);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router; 
