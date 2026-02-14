import express from "express";
import Project from "../models/Project.js";
import {
  getProjects,
  createProject,
  addMemberToProject,
  deleteProject,
  updateProject,
} from "../controllers/projectController.js";

const router = express.Router();

/* ================= PROJECTS ================= */

/* GET ALL PROJECTS */
router.get("/", getProjects);

/* CREATE PROJECT */
router.post("/", createProject);

/* ✅ GET PROJECT BY ID (IMPORTANT – THIS WAS MISSING) */
router.get("/:projectId", async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json(project);
  } catch (err) {
    res.status(400).json({ message: "Invalid project id" });
  }
});

/* ================= MEMBERS ================= */

/* ADD MEMBER TO PROJECT */
router.post("/:id/members", addMemberToProject);

/* GET SINGLE MEMBER FROM PROJECT */
router.get("/:projectId/member/:memberId", async (req, res) => {
  try {
    const { projectId, memberId } = req.params;

    if (!projectId || !memberId) {
      return res.status(400).json({ message: "Missing params" });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const member = project.members.id(memberId);
    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    res.json(member);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/:id", updateProject);
router.delete("/:id", deleteProject);




export default router;
