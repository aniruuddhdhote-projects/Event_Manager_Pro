import Task from "../models/Task.js";

/* ================= CREATE TASK ================= */
export const createTask = async (req, res) => {
  try {
    const { memberId, title, description, priority, status, date } = req.body;

    if (!memberId || !title || !date) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const task = await Task.create({
      memberId,
      title,
      description,
      priority,
      status: status || "In-progress", // ✅ enum match
      date, // ✅ required in schema
    });

    res.status(201).json(task);
  } catch (err) {
    console.log("CREATE TASK ERROR:", err.message);
    res.status(500).json({ message: err.message });
  }
};

/* ================= GET TASKS BY MEMBER ================= */
export const getTasksByMember = async (req, res) => {
  try {
    const tasks = await Task.find({
      memberId: req.params.memberId,
    }).sort({ createdAt: -1 });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ================= UPDATE TASK ================= */
export const updateTask = async (req, res) => {
  try {
    const { title, description, priority, status, date } = req.body;

    const updated = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, priority, status, date },
      { new: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


/* ================= MARK COMPLETE ================= */
export const completeTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      {
        status: "Completed", 
        completedAt: new Date(),
      },
      { new: true }
    );

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


/* ================= DELETE TASK ================= */
export const deleteTask = async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
