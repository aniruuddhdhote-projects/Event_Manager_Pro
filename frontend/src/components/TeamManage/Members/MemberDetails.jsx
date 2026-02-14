import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Modal from "../../Modal";
import "./MemberDetails.css";


const API = "http://localhost:5000";

export default function MemberDetails() {
  const { projectId, memberId } = useParams();
  const navigate = useNavigate();

  const [member, setMember] = useState(null);
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [taskLoading, setTaskLoading] = useState(true);

  // ✅ Assign Task Modal
  const [openAssign, setOpenAssign] = useState(false);
  const [assignForm, setAssignForm] = useState({
    title: "",
    description: "",
    status: "In-progress",
    date: "",
    priority: "Medium",
  });

  // ✅ Edit Task Modal
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // ✅ Load Member
  useEffect(() => {
    const loadMember = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API}/api/projects/${projectId}`);
        const found = res.data?.members?.find((m) => m._id === memberId);
        setMember(found || null);
      } catch (err) {
        console.error(err);
        setMember(null);
      } finally {
        setLoading(false);
      }
    };
    loadMember();
  }, [projectId, memberId]);

  // ✅ Load Member Tasks
  const loadTasks = async () => {
    try {
      setTaskLoading(true);
      const res = await axios.get(`${API}/api/tasks/member/${memberId}`);
      setTasks(res.data || []);
    } catch (err) {
      console.error(err);
      setTasks([]);
    } finally {
      setTaskLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memberId]);

  // ✅ Stats Calculations (Backend tasks se)
  const stats = useMemo(() => {
    const completed = tasks.filter(
      (t) => (t.status || "").toLowerCase() === "completed"
    ).length;

    const inProgress = tasks.filter((t) =>
      (t.status || "").toLowerCase().includes("progress")
    ).length;

    // ✅ Total Hours: backend me later automatic calculate karega
    // abhi agar backend se `hoursSpent` aata hai to ok, nahi to 0
    const totalHours = tasks.reduce((sum, t) => {
      const h = Number(t.hoursSpent || 0);
      return sum + (isNaN(h) ? 0 : h);
    }, 0);

    // ✅ Today Hours
    const todayStr = new Date().toISOString().slice(0, 10);
    const todayHours = tasks.reduce((sum, t) => {
      const taskDate = (t.date || "").slice(0, 10);
      if (taskDate !== todayStr) return sum;
      const h = Number(t.hoursSpent || 0);
      return sum + (isNaN(h) ? 0 : h);
    }, 0);

    return {
      todayHours,
      completed,
      inProgress,
      totalHours,
    };
  }, [tasks]);

  // ✅ Helpers
  const avatarLetter = useMemo(() => {
    const nm = member?.name || "";
    return nm ? nm[0].toUpperCase() : "M";
  }, [member]);

  const getBadgeClass = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "completed") return "status-badge completed";
    return "status-badge progress";
  };

  const getPriorityClass = (priority) => {
    const p = (priority || "").toLowerCase();
    if (p === "critical") return "priority-badge critical";
    if (p === "high") return "priority-badge high";
    if (p === "low") return "priority-badge low";
    return "priority-badge medium";
  };

  const formatDate = (d) => {
    if (!d) return "—";
    return String(d).slice(0, 10);
  };

  // ✅ Assign Task Submit
  const submitAssignTask = async () => {
    if (!assignForm.title || !assignForm.date) {
      alert("Please enter Title and Date");
      return;
    }

    try {
      await axios.post(`${API}/api/tasks`, {
        projectId,
        memberId,
        title: assignForm.title,
        description: assignForm.description,
        status: assignForm.status,
        date: assignForm.date,
        priority: assignForm.priority,
      });

      setOpenAssign(false);
      setAssignForm({
        title: "",
        description: "",
        status: "In-progress",
        date: "",
        priority: "Medium",
      });

      loadTasks();
    } catch (err) {
      console.error(err);
      alert("Failed to assign task");
    }
  };

  // ✅ Open Edit Task
  const openEditTask = (task) => {
    setSelectedTask(task);
    setOpenEdit(true);
  };

  // ✅ Save Edit Task
  const saveEditTask = async () => {
    if (!selectedTask) return;

    try {
      await axios.put(`${API}/api/tasks/${selectedTask._id}`, {
        title: selectedTask.title,
        description: selectedTask.description,
        status: selectedTask.status,
        date: selectedTask.date,
        priority: selectedTask.priority,
      });

      setOpenEdit(false);
      setSelectedTask(null);
      loadTasks();
    } catch (err) {
      console.error(err);
      alert("Failed to update task");
    }
  };

  const deleteTaskById = async (taskId) => {
  if (!window.confirm("Are you sure you want to delete this task?")) return;

  try {
    await axios.delete(`${API}/api/tasks/${taskId}`);
    setOpenEdit(false);
    setSelectedTask(null);
    loadTasks();
  } catch (err) {
    console.error(err);
    alert("Failed to delete task");
  }
};


  if (loading) return <p style={{ padding: 20 }}>Loading Member...</p>;
  if (!member) return <p style={{ padding: 20 }}>Member not found</p>;

  return (
    <div className="member-details-page">
      {/* ✅ Top Header */}
      <div className="member-topbar">
        <button className="back-link" onClick={() => navigate(-1)}>
          ← Back
        </button>
      </div>

      {/* ✅ Member Header */}
      <div className="member-header-card">
        <div className="member-header-left">
          <div className="member-avatar">{avatarLetter}</div>

          <div className="member-head-info">
            <h2>{member?.name}</h2>
            <p className="member-role">{member?.role || "—"}</p>
            <p className="member-email">{member?.email || "—"}</p>
          </div>
        </div>
      </div>

      {/* ✅ Stats */}
      <div className="stats-row">
        <div className="stat-box">
          <p className="stat-label">Today’s Hours</p>
          <h3 className="stat-value">{stats.todayHours}h</h3>
        </div>

        <div className="stat-box">
          <p className="stat-label">Completed Tasks</p>
          <h3 className="stat-value">{stats.completed}</h3>
        </div>

        <div className="stat-box">
          <p className="stat-label">In Progress</p>
          <h3 className="stat-value">{stats.inProgress}</h3>
        </div>

        <div className="stat-box">
          <p className="stat-label">Total Hours Spent</p>
          <h3 className="stat-value">{stats.totalHours}h</h3>
        </div>
      </div>

      {/* ✅ Tasks Header */}
      <div className="tasks-header">
        <h3>Tasks & Daily Progress</h3>

        <button className="assign-btn" onClick={() => setOpenAssign(true)}>
          + Assign New Task
        </button>
      </div>

      {/* ✅ Tasks Grid */}
      {taskLoading ? (
        <p style={{ padding: 10 }}>Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <h4>No tasks assigned</h4>
          <p>Click “Assign New Task” to add first task.</p>
        </div>
      ) : (
        <div className="tasks-grid">
          {tasks.map((t) => (
            <div className="task-card" key={t._id}>
              <div className="task-top">
                <div className="task-left">
                  <h4 className="task-title">{t.title}</h4>

                  <div className="badge-row">
                    <span className={getBadgeClass(t.status)}>
                      {t.status || "In-progress"}
                    </span>

                    <span className={getPriorityClass(t.priority)}>
                      {t.priority || "Medium"}
                    </span>
                  </div>
                </div>

                <div className="task-date">
                  <p className="muted-small">Date</p>
                  <p className="date-text">{formatDate(t.date)}</p>
                </div>
              </div>

              {t.description && (
                <p className="task-desc">{t.description}</p>
              )}

              <div className="task-actions">
                <button className="edit-btn" onClick={() => openEditTask(t)}>
                  Edit Task
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ✅ Assign Task Modal */}
      <Modal open={openAssign} onClose={() => setOpenAssign(false)}>
        <div className="task-modal">
          <h3 className="modal-title">Assign New Task</h3>
          <p className="modal-subtitle">Fill task details and assign.</p>

          <div className="modal-grid">
            <div className="field full">
              <label>Title</label>
              <input
                value={assignForm.title}
                placeholder="Task title"
                onChange={(e) =>
                  setAssignForm({ ...assignForm, title: e.target.value })
                }
              />
            </div>

            <div className="field full">
              <label>Description</label>
              <textarea
                value={assignForm.description}
                placeholder="Write task description..."
                onChange={(e) =>
                  setAssignForm({ ...assignForm, description: e.target.value })
                }
              />
            </div>

            <div className="field">
              <label>Status</label>
              <select
                value={assignForm.status}
                onChange={(e) =>
                  setAssignForm({ ...assignForm, status: e.target.value })
                }
              >
                <option value="In-progress">In-progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div className="field">
              <label>Importance</label>
              <select
                value={assignForm.priority}
                onChange={(e) =>
                  setAssignForm({ ...assignForm, priority: e.target.value })
                }
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="field">
              <label>Date</label>
              <input
                type="date"
                value={assignForm.date}
                onChange={(e) =>
                  setAssignForm({ ...assignForm, date: e.target.value })
                }
              />
            </div>
          </div>

          <div className="modal-actions">
            <button
              className="btn-secondary"
              onClick={() => setOpenAssign(false)}
            >
              Cancel
            </button>

            <button className="btn-primary" onClick={submitAssignTask}>
              Assign Task
            </button>
          </div>
        </div>
      </Modal>

      {/* ✅ Edit Task Modal */}
      <Modal open={openEdit} onClose={() => setOpenEdit(false)}>
        <div className="task-modal">
          <h3 className="modal-title">Edit Task</h3>
          <p className="modal-subtitle">Update task details.</p>

          {selectedTask && (
            <div className="modal-grid">
              <div className="field full">
                <label>Title</label>
                <input
                  value={selectedTask.title || ""}
                  onChange={(e) =>
                    setSelectedTask({ ...selectedTask, title: e.target.value })
                  }
                />
              </div>

              <div className="field full">
                <label>Description</label>
                <textarea
                  value={selectedTask.description || ""}
                  placeholder="Write task description..."
                  onChange={(e) =>
                    setSelectedTask({
                      ...selectedTask,
                      description: e.target.value,
                    })
                  }
                />
              </div>

              <div className="field">
                <label>Status</label>
                <select
                  value={selectedTask.status || "In-progress"}
                  onChange={(e) =>
                    setSelectedTask({ ...selectedTask, status: e.target.value })
                  }
                >
                  <option value="In-progress">In-progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div className="field">
                <label>Importance</label>
                <select
                  value={selectedTask.priority || "Medium"}
                  onChange={(e) =>
                    setSelectedTask({
                      ...selectedTask,
                      priority: e.target.value,
                    })
                  }
                >
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div className="field">
                <label>Date</label>
                <input
                  type="date"
                  value={formatDate(selectedTask.date)}
                  onChange={(e) =>
                    setSelectedTask({ ...selectedTask, date: e.target.value })
                  }
                />
              </div>
            </div>
          )}

          <div className="modal-actions">
            <button className="btn-secondary" onClick={() => setOpenEdit(false)}>
              Cancel
            </button>
            <button className="btn-secondary" onClick={() => deleteTaskById(selectedTask._id)}>
              Delete
            </button>
            <button className="btn-primary" onClick={saveEditTask}>
              Save Changes
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
