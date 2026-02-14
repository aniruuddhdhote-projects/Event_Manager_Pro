import express from "express";

const router = express.Router();

import {
  getAllLeaves,
  getLeavesByEmpId,
  createLeave,
  updateLeave,
  deleteLeave,
} from "../controllers/LeavesController.js"

router.get("/", getAllLeaves);
router.get("/:empId", getLeavesByEmpId);
router.post("/", createLeave);
router.put("/:id", updateLeave);
router.delete("/:id", deleteLeave);


export default router;