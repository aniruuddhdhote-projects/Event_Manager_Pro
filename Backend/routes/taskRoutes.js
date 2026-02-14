import express from "express";
import {
  createTask,
  getTasksByMember,
  updateTask,
  completeTask,
  deleteTask
} from "../controllers/taskController.js";

const router = express.Router();

/* CREATE TASK */
router.post("/", createTask);

/* GET TASKS BY MEMBER */
router.get("/member/:memberId", getTasksByMember);

/* UPDATE TASK */
router.put("/:id", updateTask);

/* MARK COMPLETE */
router.patch("/:id/complete", completeTask);

/* DELETE TASK */
router.delete("/:id", deleteTask);

export default router;
