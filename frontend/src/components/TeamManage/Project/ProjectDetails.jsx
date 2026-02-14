import { useParams, useNavigate } from "react-router-dom";
import "./ProjectDetails.css";
import { useEffect, useMemo, useState } from "react";
import Modal from "../../Modal";
import axios from "axios";
import { FiGrid, FiList, FiSearch, FiX } from "react-icons/fi";

const API = "http://localhost:5000";

const ProjectDetails = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  // add member modal
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // ui
  const [view, setView] = useState("grid");
  const [search, setSearch] = useState("");

  // tasks
  const [taskCounts, setTaskCounts] = useState({});

  /* ✅ LOAD PROJECT */
  useEffect(() => {
    const loadProject = async () => {
      try {
        const res = await axios.get(`${API}/api/projects/${projectId}`);
        setProject(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadProject();
  }, [projectId]);

  /* ✅ LOAD TASK COUNTS */
  useEffect(() => {
    if (!project || !project.members || project.members.length === 0) return;

    const loadTaskCounts = async () => {
      try {
        const counts = {};

        for (let m of project.members) {
          const res = await axios.get(`${API}/api/tasks/member/${m._id}`);
          counts[m._id] = res.data.length;
        }

        setTaskCounts(counts);
      } catch (err) {
        console.error(err);
      }
    };

    loadTaskCounts();
  }, [project]);

  /* ✅ FILTER MEMBERS */
  const filteredMembers = useMemo(() => {
    if (!project?.members) return [];
    const s = search.trim().toLowerCase();

    return project.members.filter((m) => {
      if (!s) return true;
      return (
        (m?.name || "").toLowerCase().includes(s) ||
        (m?.role || "").toLowerCase().includes(s) ||
        (m?.email || "").toLowerCase().includes(s)
      );
    });
  }, [project, search]);

  /* ✅ ADD MEMBER */
  const addMember = async () => {
    if (!name || !role || !email || !phone) return;

    try {
      const res = await axios.post(`${API}/api/projects/${projectId}/members`, {
        name,
        role,
        email,
        phone,
      });

      setProject(res.data);

      setShowModal(false);
      setName("");
      setRole("");
      setEmail("");
      setPhone("");
    } catch (err) {
      console.error(err);
      alert("Failed to add member");
    }
  };

  const openMember = (memberId) => {
    navigate(`/projects/${projectId}/members/${memberId}`);
  };

  const getTaskBadgeClass = (count) => {
    if (!count) return "task-badge zero";
    if (count <= 2) return "task-badge low";
    return "task-badge high";
  };

  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;
  if (!project) return <p style={{ padding: 20 }}>Project not found</p>;

  return (
    <div className="project-details-page">
      {/* ✅ STICKY HEADER */}
      <div className="project-topbar">
        <button className="back-link" onClick={() => navigate(-1)}>
          ← Back to Projects
        </button>

        <button
          className="add-member-main-btn"
          onClick={() => setShowModal(true)}
        >
          + Add Member
        </button>
      </div>

      {/* ✅ PROJECT HEADER */}
      <div className="project-header">
        <div className="project-title-wrap">
          <h1 className="project-title">{project.title}</h1>
          <p className="project-desc">{project.desc}</p>
        </div>
      </div>

      {/* ✅ TOOLBAR */}
      <div className="members-toolbar">
        <div className="search-box">
          {/* <FiSearch className="search-left-icon" /> */}
          <input
            placeholder="Search members by name, role, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="clear-search-btn" onClick={() => setSearch("")}>
              <FiX />
            </button>
          )}
        </div>

        <div className="view-toggle">
          <button
            className={view === "grid" ? "active" : ""}
            onClick={() => setView("grid")}
            title="Card view"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                <rect x="14" y="14" width="7" height="7" rx="1"></rect>
              </svg>
          </button>
          <button
            className={view === "table" ? "active" : ""}
            onClick={() => setView("table")}
            title="Table view"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="3" y1="9" x2="21" y2="9"></line>
                <line x1="3" y1="15" x2="21" y2="15"></line>
                <line x1="9" y1="3" x2="9" y2="21"></line>
                <line x1="15" y1="3" x2="15" y2="21"></line>
              </svg>
          </button>
        </div>
      </div>

      {/* ✅ GRID / TABLE */}
      {filteredMembers.length === 0 ? (
        <div className="empty-state">
          <h3>No members found</h3>
          <p>Try changing your search or add a new member.</p>
          <button
            className="add-member-main-btn"
            onClick={() => setShowModal(true)}
          >
            + Add Member
          </button>
        </div>
      ) : view === "grid" ? (
        <div className="members-grid grid">
          {filteredMembers.map((m) => {
            const taskCount = taskCounts[m._id] || 0;

            return (
              <div
                className="member-card"
                key={m._id}
                onClick={() => openMember(m._id)}
              >
                <span className={getTaskBadgeClass(taskCount)}>
                  {taskCount} Tasks
                </span>

                <div className="member-card-top vertical">
                  <div className="avatar">
                    {(m.name || "?")[0].toUpperCase()}
                  </div>

                  <div className="member-body center">
                    <h4>{m.name}</h4>
                    <p className="role">{m.role}</p>
                    <p className="email">{m.email}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="members-table-wrap">
          <table className="members-table">
            <thead>
              <tr>
                {/* <th>Emp ID</th> */}
                <th>Name</th>
                <th>Email</th>
                <th>Mobile No</th>
                <th>Role</th>
                <th>Tasks</th>
              </tr>
            </thead>

            <tbody>
              {filteredMembers.map((m) => {
                const taskCount = taskCounts[m._id] || 0;

                return (
                  <tr key={m._id} onClick={() => openMember(m._id)}>
                    {/* <td>{m.empId || "—"}</td> */}
                    <td>{m.name || "—"}</td>
                    <td>{m.email || "—"}</td>
                    <td>{m.phone || "—"}</td>
                    <td>{m.role || "—"}</td>
                    <td>
                      <span className={getTaskBadgeClass(taskCount)}>
                        {taskCount} Tasks
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ✅ ADD MEMBER MODAL */}
      <Modal open={showModal} onClose={() => setShowModal(false)}>
        <div className="add-member-modal">
          <h3 className="modal-title">Add Member</h3>
          <p className="modal-subtitle">Add a new member to this project.</p>

          <div className="modal-form-grid">
            <div className="field">
              <label>Name</label>
              <input
                value={name}
                placeholder="Full name"
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="field">
              <label>Role</label>
              <input
                value={role}
                placeholder="Role / Position"
                onChange={(e) => setRole(e.target.value)}
              />
            </div>

            <div className="field">
              <label>Email</label>
              <input
                value={email}
                placeholder="Email"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label>Phone</label>
              <input
                value={phone}
                placeholder="Phone"
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-actions">
            <button
              className="btn-secondary"
              onClick={() => setShowModal(false)}
            >
              Cancel
            </button>

            <button className="btn-primary" onClick={addMember}>
              Add Member
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ProjectDetails;
