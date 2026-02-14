import Project from "../models/Project.js";

/* sab projects lao */
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find();
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* naya project banao */
export const createProject = async (req, res) => {
  try {
    const project = new Project(req.body);
    await project.save();
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* ✅ ADD MEMBER */
export const addMemberToProject = async (req, res) => {
  const { name, role, email, phone } = req.body;

  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    project.members.push({ name, role, email, phone });
    await project.save();

    res.json(project); // updated project bhej rahe hain
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
export const deleteProject = async (req, res) => {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Project not found" });
    res.json({ message: "Project deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;

    const { title, desc } = req.body; // ✅ backend fields

    const updated = await Project.findByIdAndUpdate(
      id,
      {
        ...(title !== undefined && { title }),
        ...(desc !== undefined && { desc }),
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
