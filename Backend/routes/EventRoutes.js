import express from "express";
import {
  createEvent,
  getEvents,
  deleteEvent,
  updateEvent,
} from "../controllers/EventController.js";

const router = express.Router();

router.post("/", createEvent);
router.get("/", getEvents);
router.delete("/:id", deleteEvent);

// ✅ UPDATE EVENT
router.put("/:id", updateEvent);

export default router;