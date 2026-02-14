import React, { useMemo, useEffect, useState } from "react";
import axios from "axios";
import Modal from "../Modal";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { FaPen, FaTrash, FaPlus, FaRegTrashAlt } from "react-icons/fa";
import "./LeaveManage.css";

const months = [
  "All Months",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const years = ["All Years", 2026, 2025, 2024];
const leaveTypes = ["Sick Leave", "Casual Leave", "Annual Leave", "Other"];

// ✅ frontend safe id generator
const makeId = () => `TMP_${Date.now()}_${Math.floor(Math.random() * 100000)}`;

// ✅ dd-mm-yyyy -> yyyy-mm-dd (backend safe)
const normalizeDate = (dateStr) => {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;

  // if dd-mm-yyyy
  if (parts[0].length === 2 && parts[2].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return dateStr; // already yyyy-mm-dd
};

const LeaveManage = () => {
  // ✅ filters
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("All Months");
  const [year, setYear] = useState("All Years");
  const [filterDate, setFilterDate] = useState("");

  // ✅ data state (Employees)
  const [employees, setEmployees] = useState([]);

  // ✅ view modal
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // ✅ edit modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editEmployeeId, setEditEmployeeId] = useState("");
  const [editLeaves, setEditLeaves] = useState([]);

  // ✅ Load employees from backend
  const loadEmployees = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/employees");
      setEmployees(res.data?.employees || []);
    } catch (err) {
      console.log("Error fetching employees:", err);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  // ✅ Filter Employees (search now includes id, name, email, mobile, role, leaveCount)
  const filteredEmployees = useMemo(() => {
    const s = search.trim().toLowerCase();

    return (employees || []).filter((emp) => {
      const empId = emp?._id || "";
      const name = emp?.name || "";
      const email = emp?.email || "";
      const mobile = emp?.mobile || "";
      const role = emp?.role || "";
      const leaveCount = emp?.leaveCount ?? (emp?.leaves?.length ?? 0);

      const matchesSearch =
        !s ||
        empId.toLowerCase().includes(s) ||
        name.toLowerCase().includes(s) ||
        email.toLowerCase().includes(s) ||
        String(mobile).toLowerCase().includes(s) ||
        role.toLowerCase().includes(s) ||
        String(leaveCount).includes(s);

      const byLeaveFilter = (emp?.leaves || []).some((l) => {
        const dt = l?.fromDate ? new Date(l.fromDate) : null;
        if (!dt) return false;

        const mName = dt.toLocaleString("en-US", { month: "long" });
        const y = dt.getFullYear();
        const iso = dt.toISOString().slice(0, 10);

        const matchesMonth = month === "All Months" || mName === month;
        const matchesYear = year === "All Years" || y === Number(year);
        const matchesDate = !filterDate || iso === filterDate;

        return matchesMonth && matchesYear && matchesDate;
      });

      const anyLeaveFilterActive =
        month !== "All Months" || year !== "All Years" || !!filterDate;

      return matchesSearch && (!anyLeaveFilterActive || byLeaveFilter);
    });
  }, [employees, search, month, year, filterDate]);

  // ✅ Export Excel (added email, mobile, role)
  const exportToExcel = () => {
    const flatData = filteredEmployees.map((emp) => ({
      EMP_ID: emp._id,
      NAME: emp.name || "",
      EMAIL: emp.email || "",
      MOBILE: emp.mobile || "",
      ROLE: emp.role || "",
      LEAVE_COUNT: emp.leaveCount ?? (emp.leaves?.length ?? 0),
      LEAVES: (emp.leaves || [])
        .map(
          (l) => `${l.status || "Leave"} (${String(l.fromDate).slice(0, 10)})`
        )
        .join(", "),
    }));

    const worksheet = XLSX.utils.json_to_sheet(flatData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "LeaveData");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const data = new Blob([excelBuffer], {
      type: "application/octet-stream",
    });

    saveAs(data, "Leave_Management_Data.xlsx");
  };

  // ✅ open edit modal
  const openEditModal = (emp) => {
    setSelectedEmployee(null);
    setEditEmployeeId(emp._id);

    const uiLeaves = (emp.leaves || []).map((l) => ({
      _id: l._id || makeId(),
      type: l.status || "Sick Leave",
      date: l.fromDate ? String(l.fromDate).slice(0, 10) : "",
      reason: l.reason || "",
    }));

    setEditLeaves(uiLeaves);
    setEditModalOpen(true);
  };

  // ✅ close edit modal
  const closeEditModal = () => {
    setEditModalOpen(false);
    setEditEmployeeId("");
    setEditLeaves([]);
  };

  // ✅ add new leave
  const addNewLeave = () => {
    setEditLeaves((prev) => [
      ...prev,
      { _id: makeId(), type: "Sick Leave", date: "", reason: "" },
    ]);
  };

  // ✅ delete leave from UI (local)
  const deleteLeaveLocal = (idx) => {
    setEditLeaves((prev) => prev.filter((_, i) => i !== idx));
  };

  // ✅ update leave local
  const updateLeaveLocal = (idx, key, value) => {
    setEditLeaves((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [key]: value };
      return copy;
    });
  };

  // ✅ save edit leaves (backend)
  const saveEditPage = async () => {
    try {
      const payload = (editLeaves || [])
        .map((l) => ({
          status: l.type,
          fromDate: normalizeDate(l.date),
          reason: l.reason || "",
        }))
        .filter((l) => l.status && l.fromDate);

      await axios.put(
        `http://localhost:5000/api/employees/${editEmployeeId}/leaves`,
        { leaves: payload }
      );

      await loadEmployees();
      closeEditModal();
    } catch (err) {
      console.log("Save Leaves Error:", err);
    }
  };

  // ✅ delete employee (all leaves) => backend also update
  const deleteEmployee = async (empId) => {
    const ok = window.confirm("Delete ALL leaves of this employee?");
    if (!ok) return;

    try {
      await axios.put(`http://localhost:5000/api/employees/${empId}/leaves`, {
        leaves: [],
      });

      await loadEmployees();
      if (selectedEmployee?._id === empId) setSelectedEmployee(null);
    } catch (err) {
      console.log("Delete Leaves Error:", err);
    }
  };

  return (
    <div className="leave-container">
      <h2>Leave Management</h2>

      {/* Filters */}
      <div className="filters">
        <input
          type="text"
          placeholder="Search by id/name/email/mobile/role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={month} onChange={(e) => setMonth(e.target.value)}>
          {months.map((m, i) => (
            <option key={i}>{m}</option>
          ))}
        </select>

        <select value={year} onChange={(e) => setYear(e.target.value)}>
          {years.map((y, i) => (
            <option key={i}>{y}</option>
          ))}
        </select>

        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
        />

        <button className="export-btn" onClick={exportToExcel}>
          Export
        </button>
      </div>

      {/* Table */}
      <table className="leave-table">
        <thead>
          <tr>
            <th>EMP ID</th>
            <th>EMP NAME</th>
            <th>EMAIL</th>
            <th>MOBILE</th>
            <th>ROLE</th>
            <th>LEAVES</th>
            <th>LEAVE COUNT</th>
            <th>ACTIONS</th>
          </tr>
        </thead>

        <tbody>
          {filteredEmployees.map((emp) => (
            <tr key={emp._id}>
              <td className="emp-id">{emp.empId || emp._id}</td>
              <td>{emp.name}</td>
              <td>{emp.email || "—"}</td>
              <td>{emp.mobile || "—"}</td>
              <td>{emp.role || "—"}</td>

              <td>
                <span
                  className="leave-link"
                  onClick={() => setSelectedEmployee(emp)}
                >
                  View Leaves
                </span>
              </td>

              <td>
                <span className="leave-count-badge">
                  {emp.leaveCount ?? (emp.leaves?.length ?? 0)}
                </span>
              </td>

              <td>
                <div className="action-buttons">
                  <button
                    className="action-btn edit-btn"
                    onClick={() => openEditModal(emp)}
                  >
                    <FaPen />
                  </button>

                  <button
                    className="action-btn delete-btn"
                    onClick={() => deleteEmployee(emp._id)}
                  >
                    <FaTrash />
                  </button>
                </div>
              </td>
            </tr>
          ))}

          {filteredEmployees.length === 0 && (
            <tr>
              <td colSpan="8" className="no-data">
                No records found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* ✅ View Leaves Modal */}
      {selectedEmployee && (
        <Modal open={selectedEmployee} onClose={() => setSelectedEmployee(null)}>
          <div className="modal-header">
            <div>
              <h3>Leave Details - {selectedEmployee.name}</h3>
              <p>Employee Leaves</p>
            </div>

            <span
              className="close-btn"
              onClick={() => setSelectedEmployee(null)}
            >
              ✕
            </span>
          </div>

          <div className="modal-body">
            {(selectedEmployee.leaves || []).map((l, i) => (
              <div className="leave-card" key={l._id || i}>
                <div>
                  <label>Leave Type</label>
                  <p>{l.status}</p>
                </div>

                <div>
                  <label>Date</label>
                  <p>{String(l.fromDate).slice(0, 10)}</p>
                </div>

                <div>
                  <label>Reason</label>
                  <p>{l.reason}</p>
                </div>
              </div>
            ))}

            {selectedEmployee.leaves?.length === 0 && (
              <p style={{ padding: 10 }}>No leaves found</p>
            )}
          </div>
        </Modal>
      )}

      {/* ✅ Edit Employee Modal */}
      {editModalOpen && editEmployeeId && (
        <Modal open={editModalOpen} onClose={closeEditModal}>
          <div className="modal-header">
            <div>
              <h3>
                Edit Employee Leave Details -{" "}
                {employees.find((e) => e._id === editEmployeeId)?.name ||
                  editEmployeeId}
              </h3>
              <p>Update employee leave records</p>
            </div>

            <span className="close-btn" onClick={closeEditModal}>
              ✕
            </span>
          </div>

          <div className="modal-body">
            <div className="edit-leaves-wrap">
              {editLeaves.map((leave, idx) => (
                <div className="edit-leave-card" key={leave._id || idx}>
                  <div className="edit-leave-grid">
                    <div className="edit-leave-field">
                      <label>Leave Type</label>
                      <select
                        value={leave.type}
                        onChange={(e) =>
                          updateLeaveLocal(idx, "type", e.target.value)
                        }
                      >
                        {leaveTypes.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </div>

                    <div className="edit-leave-field">
                      <label>Date</label>
                      <input
                        type="date"
                        value={leave.date}
                        onChange={(e) =>
                          updateLeaveLocal(idx, "date", e.target.value)
                        }
                      />
                    </div>

                    <div className="edit-leave-field full">
                      <label>Reason</label>
                      <input
                        type="text"
                        value={leave.reason}
                        placeholder="Reason"
                        onChange={(e) =>
                          updateLeaveLocal(idx, "reason", e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="edit-leave-actions">
                    <button
                      className="edit-leave-delete-btn"
                      onClick={() => deleteLeaveLocal(idx)}
                      title="Remove"
                    >
                      <FaRegTrashAlt />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="edit-popup-footer">
              <div className="edit-popup-left">
                <button className="edit-popup-add-btn" onClick={addNewLeave}>
                  <FaPlus /> Add Leave
                </button>
              </div>

              <div className="edit-popup-right">
                <button
                  className="edit-popup-cancel-btn"
                  onClick={closeEditModal}
                >
                  Cancel
                </button>

                <button className="edit-popup-save-btn" onClick={saveEditPage}>
                  Save Changes
                </button>
              </div>
            </div>

            <div className="edit-popup-note">
              * Now leaves are saved in backend ✅
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default LeaveManage;
