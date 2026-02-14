import { useState, useEffect } from "react";
import axios from "axios";

const AssignWorkModal = ({ memberId, onClose, onAdded, task }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const isViewMode = !!task;

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || "");
    }
  }, [task]);

  /* TIME SPENT */
  const getTimeSpent = () => {
    if (!task?.createdAt) return "";

    const start = new Date(task.createdAt);
    const end = task.completedAt ? new Date(task.completedAt) : new Date();

    const diff = Math.floor((end - start) / 1000);
    const days = Math.floor(diff / 86400);
    const hours = Math.floor((diff % 86400) / 3600);
    const minutes = Math.floor((diff % 3600) / 60);

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  /* ASSIGN */
  const assignWork = async () => {
    if (!title.trim()) return;

    setLoading(true);
    await axios.post("http://localhost:5000/api/tasks", {
      memberId,
      title,
      description,
    });

    onAdded();
    onClose();
    setLoading(false);
  };

  /* UPDATE */
  const updateTask = async () => {
    await axios.put(`http://localhost:5000/api/tasks/${task._id}`, {
      title,
      description,
    });
    onAdded();
    onClose();
  };

  /* COMPLETE */
  const markComplete = async () => {
    await axios.patch(
      `http://localhost:5000/api/tasks/${task._id}/complete`
    );
    onAdded();
    onClose();
  };

  /* DELETE */
  const deleteTask = async () => {
    if (!window.confirm("Delete this task?")) return;
    await axios.delete(
      `http://localhost:5000/api/tasks/${task._id}`
    );
    onAdded();
    onClose();
  };

  return (
    <div>
      <h3>
        {task ? "Task Details" : "Assign Work"}
      </h3>

      {task && (
        <p style={{ fontSize: 13, color: "gray" }}>
          Assigned: {new Date(task.createdAt).toLocaleString()} <br />
          Time spent: <b>{getTimeSpent()}</b>
        </p>
      )}

      <input
        className="field"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        disabled={task?.status === "done"}
      />

      <textarea
        className="field"
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        disabled={task?.status === "done"}
      />

      <div className="modal-actions">
        <button className="cancel-btn" onClick={onClose}>
          Close
        </button>

        {!task && (
          <button className="create-btn" onClick={assignWork}>
            Assign
          </button>
        )}

        {task && task.status !== "done" && (
          <>
            <button className="create-btn" onClick={updateTask}>
              Update
            </button>
            <button className="create-btn" onClick={markComplete}>
              Mark Complete
            </button>
            <button className="delete-btn" onClick={deleteTask}>
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default AssignWorkModal;
