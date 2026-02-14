import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./Profile.css";
import { FiMoon, FiSun } from "react-icons/fi";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

const API = "http://localhost:5000";

const Profile = () => {
  const [editModal, setEditModal] = useState(false);
  const [closingModal, setClosingModal] = useState(false);

  const [user, setUser] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "",
    joiningDate: "",
    empId: "",
    department: "",
    designation: "",
    address: "",
  });

  const requiredFields = ["fullName", "email", "phone"];

  const [password, setPassword] = useState({
    currentPass: "",
    newPass: "",
    confirmPass: "",
  });

  const [showPass, setShowPass] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [lastLoginTime, setLastLoginTime] = useState("");

  const [loginHistory] = useState([
    {
      time: "2026-01-19 10:45 AM",
      device: "Windows Laptop",
      browser: "Chrome",
      location: "Pune, IN",
      ip: "192.168.1.5",
    },
    {
      time: "2026-01-18 08:15 PM",
      device: "Android Phone",
      browser: "Chrome Mobile",
      location: "Pune, IN",
      ip: "192.168.1.9",
    },
    {
      time: "2026-01-17 09:30 AM",
      device: "Windows Laptop",
      browser: "Edge",
      location: "Pune, IN",
      ip: "192.168.1.15",
    },
    {
      time: "2026-01-16 07:05 PM",
      device: "iPhone",
      browser: "Safari",
      location: "Mumbai, IN",
      ip: "192.168.1.20",
    },
  ]);

  const [notifications] = useState([
    { msg: " New employee was added in system", time: "2 min ago" },
    { msg: " Password changed successfully", time: "1 hour ago" },
    { msg: " Project assigned to a member", time: "Yesterday" },
    { msg: " Leave request approved", time: "2 days ago" },
  ]);

  const [settings, setSettings] = useState({
    darkMode: false,
  });

  const [showAllNotifs, setShowAllNotifs] = useState(false);
  const [showAllLogins, setShowAllLogins] = useState(false);

  const NOTIF_LIMIT = 2;
  const LOGIN_LIMIT = 2;

  // ✅ Pie Chart backend se aayega
  const [chartData, setChartData] = useState([
    { name: "Completed", value: 0, color: "#2563eb" },
    { name: "Pending", value: 0, color: "#93c5fd" },
    { name: "Overdue", value: 0, color: "#ef4444" },
  ]);

  const totalChartValue = useMemo(() => {
    return chartData.reduce((acc, cur) => acc + (cur.value || 0), 0);
  }, [chartData]);

  const missingFields = useMemo(() => {
    return requiredFields.filter((f) => !String(user?.[f] || "").trim());
  }, [user]);

  const completionPercent = useMemo(() => {
    const total = requiredFields.length;
    const done = total - missingFields.length;
    return Math.round((done / total) * 100);
  }, [missingFields]);

  const toggleDarkMode = () => {
    setSettings((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const startEdit = () => {
    setEditModal(true);
  };

  const cancelEdit = () => {
    setClosingModal(true);

    setTimeout(() => {
      setEditModal(false);
      setClosingModal(false);

      setPassword({ currentPass: "", newPass: "", confirmPass: "" });
      setShowPass({ current: false, new: false, confirm: false });
    }, 220);
  };

  // ✅ AUTH HEADER (no hardcode)
  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // ✅ Load Profile
  const loadUser = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.log("Token missing. Please login again.");
        return;
      }

      const res = await axios.get(`${API}/api/profile/admin`);
      if (res?.data?.user) {
        setUser(res.data.user);
      }
    } catch (err) {
      console.error("Failed to load user", err);
    }
  };

  // ✅ Load Pie Chart
  const loadChart = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await axios.get(
        `${API}/api/profile/work-overview`,
        getAuthHeaders()
      );

      const { completed = 0, pending = 0, overdue = 0 } = res.data || {};

      setChartData([
        { name: "Completed", value: completed, color: "#2563eb" },
        { name: "Pending", value: pending, color: "#93c5fd" },
        { name: "Overdue", value: overdue, color: "#ef4444" },
      ]);
    } catch (err) {
      console.error("Failed to load chart data", err);
    }
  };

  useEffect(() => {
    loadUser();
    loadChart();

    const now = new Date();
    setLastLoginTime(now.toLocaleString());
  }, []);

  // ✅ Save Profile
  const saveProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return alert("Token missing, please login again");

      const res = await axios.put(`${API}/api/profile/admin`, user);



      // ✅ Always reload latest from DB
      await loadUser();

      alert("Profile Updated Successfully ✅");
setUser(res.data.user);

      setClosingModal(true);
      setTimeout(() => {
        setEditModal(false);
        setClosingModal(false);
      }, 220);
    } catch (err) {
      console.log(err);
      alert(err?.response?.data?.message || "Backend error occurred");
    }
  };

  // ✅ Change Password (with current password verify)
  const changePassword = async () => {
    if (!password.currentPass) return alert("Enter current password");
    if (!password.newPass) return alert("Enter new password");
    if (password.newPass.length < 6)
      return alert("Password must be 6+ characters");
    if (password.newPass !== password.confirmPass)
      return alert("New password & confirm password not matching ");

    try {
      const token = localStorage.getItem("token");
      if (!token) return alert("Token missing, please login again");

      await axios.put(
        `${API}/api/profile/change-password`,
        {
          currentPassword: password.currentPass,
          newPassword: password.newPass,
        },
        getAuthHeaders()
      );

      alert("Password Changed Successfully ✅");
      setPassword({ currentPass: "", newPass: "", confirmPass: "" });
    } catch (err) {
      console.log(err);
      alert(err?.response?.data?.message || "Password change failed");
    }
  };

  const shownNotifications = showAllNotifs
    ? notifications
    : notifications.slice(0, NOTIF_LIMIT);

  const shownLoginHistory = showAllLogins
    ? loginHistory
    : loginHistory.slice(0, LOGIN_LIMIT);

  return (
    <div className={`profile-container ${settings.darkMode ? "dark" : ""}`}>
      {/* ✅ TOP TITLE + BUTTONS */}
      <div className="profile-top">
        <div className="profile-top-left">
          <h2 className="page-title">Profile</h2>
          <div className="subtext">
            <span className="badge">Completion: {completionPercent}%</span>
            {missingFields.length > 0 && (
              <span className="warn">Missing: {missingFields.join(", ")}</span>
            )}
          </div>
        </div>

        <div className="profile-top-right">
          <button
            className={`theme-toggle-btn ${
              settings.darkMode ? "is-dark" : "is-light"
            }`}
            onClick={toggleDarkMode}
            type="button"
            title={settings.darkMode ? "Light Mode" : "Dark Mode"}
          >
            {settings.darkMode ? <FiSun /> : <FiMoon />}
          </button>

          <button className="btn" onClick={startEdit}>
            Edit Profile
          </button>
        </div>
      </div>

      {/* ✅ TWO CARDS SIDE BY SIDE */}
      <div className="profile-row">
        {/* ✅ LEFT SIDE */}
        <div>
          <div className="profile-card admin-card">
            <div className="profile-header">
              <div className="avatar">
                {user?.fullName ? user.fullName[0] : "U"}
              </div>

              <p className="designation-text">{user.designation || user.role}</p>

              <h3 className="profile-name">{user?.fullName || "User"}</h3>

              <div className="admin-info">
                <div>Email: {user.email || "—"}</div>
                <div>Phone: {user.phone || "—"}</div>
                <div>Role: {user.role || "—"}</div>

                <p className="last-login">
                  Last Login: <b>{lastLoginTime || "—"}</b>
                </p>
              </div>
            </div>
          </div>

          {/* ✅ GRAPH CARD */}
          <div className="profile-card chart-card">
            <div className="chart-top">
              <h3 className="chart-title">Work Overview</h3>
              <span className="chart-subtitle">This Month</span>
            </div>

            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={4}
                  >
                    {chartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>

              <div className="chart-center">
                <div className="chart-total">{totalChartValue}</div>
                <div className="chart-label">Total</div>
              </div>
            </div>

            <div className="chart-mini-stats">
              {chartData.map((d, i) => (
                <div key={i} className="mini-stat">
                  <span className="dot" style={{ background: d.color }}></span>
                  <span className="mini-name">{d.name}</span>
                  <b className="mini-value">{d.value}</b>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ✅ RIGHT CARD */}
        <div className="profile-card right-card">
          <div className="right-box">
            <h3 className="right-title">Notifications</h3>

            <div className="notif-row">
              <div className="notif-list">
                {shownNotifications.map((n, i) => (
                  <div className="notif-item" key={i}>
                    <div>{n.msg}</div>
                    <div className="muted">{n.time}</div>
                  </div>
                ))}
              </div>

              {notifications.length > NOTIF_LIMIT && (
                <button
                  className="more-btn"
                  onClick={() => setShowAllNotifs(!showAllNotifs)}
                  type="button"
                >
                  {showAllNotifs ? "Show Less" : "More"}
                </button>
              )}
            </div>
          </div>

          <div className="right-box" style={{ marginTop: "14px" }}>
            <h3 className="right-title">Login Activity</h3>

            <div className="activity-list">
              {shownLoginHistory.map((item, idx) => (
                <div className="activity-item" key={idx}>
                  <div className="activity-left">
                    <b>{item.time}</b>
                    <div className="activity-sub">
                      {item.device} • {item.browser}
                    </div>
                  </div>

                  <div className="activity-right">
                    <div>{item.location}</div>
                    <div className="muted">IP: {item.ip}</div>
                  </div>
                </div>
              ))}
            </div>

            {loginHistory.length > LOGIN_LIMIT && (
              <button
                className="more-btn"
                onClick={() => setShowAllLogins(!showAllLogins)}
                type="button"
              >
                {showAllLogins ? "Show Less" : "More"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ✅ EDIT PROFILE MODAL */}
      {editModal && (
        <div className={`edit-modal-overlay ${closingModal ? "closing" : ""}`}>
          <div className={`edit-modal ${closingModal ? "closing" : ""}`}>
            <div className="edit-modal-top">
              <h3 className="edit-modal-title">Edit Profile</h3>

              <button
                className="edit-modal-close"
                onClick={cancelEdit}
                type="button"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="profile-grid" style={{ marginTop: "12px" }}>
              <div>
                <label>Email *</label>
                <input name="email" value={user.email || ""} readOnly />
              </div>

              <div>
                <label>Phone *</label>
                <input
                  name="phone"
                  value={user.phone || ""}
                  onChange={handleChange}
                  className={!user.phone ? "missing" : ""}
                />
              </div>

              <div>
                <label>Full Name *</label>
                <input
                  name="fullName"
                  value={user.fullName || ""}
                  onChange={handleChange}
                  className={!user.fullName ? "missing" : ""}
                />
              </div>

              <div>
                <label>Department</label>
                <input
                  name="department"
                  value={user.department || ""}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>Designation</label>
                <input
                  name="designation"
                  value={user.designation || ""}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>Emp ID</label>
                <input
                  name="empId"
                  value={user.empId || ""}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>Role</label>
                <input
                  name="role"
                  value={user.role || ""}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>Address</label>
                <input
                  name="address"
                  value={user.address || ""}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="modal-section">
              <h4 className="modal-subtitle">Change Password</h4>

              <div className="password-grid">
                <div className="pass-field">
                  <input
                    type={showPass.current ? "text" : "password"}
                    placeholder="Current Password"
                    value={password.currentPass}
                    onChange={(e) =>
                      setPassword({
                        ...password,
                        currentPass: e.target.value,
                      })
                    }
                  />
                  <button
                    className="eye-btn"
                    onClick={() =>
                      setShowPass({
                        ...showPass,
                        current: !showPass.current,
                      })
                    }
                    type="button"
                  >
                    {showPass.current ? "Hide" : "Show"}
                  </button>
                </div>

                <div className="pass-field">
                  <input
                    type={showPass.new ? "text" : "password"}
                    placeholder="New Password"
                    value={password.newPass}
                    onChange={(e) =>
                      setPassword({ ...password, newPass: e.target.value })
                    }
                  />
                  <button
                    className="eye-btn"
                    onClick={() =>
                      setShowPass({ ...showPass, new: !showPass.new })
                    }
                    type="button"
                  >
                    {showPass.new ? "Hide" : "Show"}
                  </button>
                </div>

                <div className="pass-field">
                  <input
                    type={showPass.confirm ? "text" : "password"}
                    placeholder="Confirm Password"
                    value={password.confirmPass}
                    onChange={(e) =>
                      setPassword({ ...password, confirmPass: e.target.value })
                    }
                  />
                  <button
                    className="eye-btn"
                    onClick={() =>
                      setShowPass({
                        ...showPass,
                        confirm: !showPass.confirm,
                      })
                    }
                    type="button"
                  >
                    {showPass.confirm ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button className="save" onClick={changePassword}>
                Change Password
              </button>
            </div>

            <div className="edit-modal-actions">
              <button className="btn save" onClick={saveProfile}>
                Save Changes
              </button>
              <button className="btn cancel" onClick={cancelEdit}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
