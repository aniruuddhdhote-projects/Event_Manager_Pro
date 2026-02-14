import "./TeamManage.css";
import { FiPlus, FiUsers, FiX, FiEdit2, FiTrash2 } from "react-icons/fi";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Modal from "../Modal";
import { useProjects } from "../../context/ProjectContext";
import axios from "axios";

const TeamManage = () => {
  const navigate = useNavigate();
  const { projects, setProjects } = useProjects();

  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  const [confirmDelete, setConfirmDelete] = useState(null);

  const [loading, setLoading] = useState(false);

  /* ---------- GET PROJECTS ✅ (MISSING THA) ---------- */
  const fetchProjects = async (retry = 2) => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/projects");
      setProjects(res.data || []);
    } catch (err) {
      console.log("Fetch projects error:", err);

      // ✅ retry after 1 sec (backend slow start)
      if (retry > 0) {
        setTimeout(() => fetchProjects(retry - 1), 1000);
        return;
      }

      // ✅ alert mat dikha, sirf console
      // alert("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchProjects();
  }, []);

  /* ---------- CREATE / UPDATE ---------- */
  const submitProject = async () => {
    try {
      if (!title.trim()) return;

      if (editingProject) {
        const res = await axios.put(
          `http://localhost:5000/api/projects/${editingProject._id}`,
          { title, desc }
        );

        setProjects((prev) =>
          prev.map((p) => (p._id === editingProject._id ? res.data : p))
        );
      } else {
        const res = await axios.post("http://localhost:5000/api/projects", {
          title,
          desc,
          members: [],
        });

        setProjects((prev) => [...prev, res.data]);
      }

      closeModal();
    } catch (err) {
      console.log("Create/Update project error:", err);
      alert("Something went wrong!");
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProject(null);
    setTitle("");
    setDesc("");
  };

  const openCreateModal = () => {
    setEditingProject(null);
    setTitle("");
    setDesc("");
    setShowModal(true);
  };

  /* ---------- DELETE ---------- */
  const deleteProject = async () => {
    try {
      if (!confirmDelete?._id) return;

      await axios.delete(`http://localhost:5000/api/projects/${confirmDelete._id}`);
      setProjects((prev) => prev.filter((p) => p._id !== confirmDelete._id));
      setConfirmDelete(null);
    } catch (err) {
      console.log("Delete project error:", err);
      alert("Failed to delete project");
    }
  };

  const filteredProjects = (projects || []).filter((p) =>
    (p.title || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="team-page">
      <div className="team-header">
        <div className="project-title-wrap">
          <h1>Team Manage</h1>
          <p className="search-project" >Search Project By Name</p>
        </div>
        <button className="new-project-btn" onClick={openCreateModal}>
          <FiPlus /> New Project
        </button>
      </div>
      <div className="search-wrapper">
        <div className="search-box-team">
          <input
            placeholder="Search project..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* ✅ Loading */}
      {loading ? (
        <p style={{ padding: "20px" }}>Loading projects...</p>
      ) : (
        <div className="grid-container">
          {filteredProjects.map((p) => (
            <div
              key={p._id}
              className="project-card"
              onClick={() => navigate(`/projects/${p._id}`)}
            >
              {/* ACTIONS */}
              <div className="card-actions" onClick={(e) => e.stopPropagation()}>
                <FiEdit2
                  title="Edit"
                  onClick={() => {
                    setEditingProject(p);
                    setTitle(p.title || "");
                    setDesc(p.desc || "");
                    setShowModal(true);
                  }}
                />
                <FiTrash2 title="Delete" onClick={() => setConfirmDelete(p)} />
              </div>

              <h3>{p.title}</h3>
              <p>{p.desc}</p>

              <div className="team-info">
                <FiUsers />
                <span>{p.members?.length || 0} Team Members</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      <Modal open={showModal} onClose={closeModal}>
        <div className="modal-header">
          <h3>{editingProject ? "Edit Project" : "Create Project"}</h3>
          <FiX onClick={closeModal} />
        </div>

        <input
          placeholder="Project Name"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Description"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />

        <div className="modal-actions">
          <button className="cancel-btn" onClick={closeModal}>
            Cancel
          </button>
          <button className="create-btn" onClick={submitProject}>
            {editingProject ? "Update" : "Create"}
          </button>
        </div>
      </Modal>

      {/* DELETE CONFIRM */}
      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)}>
        <h3>Delete Project</h3>
        <p>
          Are you sure you want to delete <b>{confirmDelete?.title}</b>?
        </p>

        <div className="modal-actions">
          <button className="cancel-btn" onClick={() => setConfirmDelete(null)}>
            Cancel
          </button>
          <button className="delete-btn" onClick={deleteProject}>
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default TeamManage;
