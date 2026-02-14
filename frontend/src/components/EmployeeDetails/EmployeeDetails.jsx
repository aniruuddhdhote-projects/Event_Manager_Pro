import { useEffect, useState, useRef } from "react";
import axios from "axios";
import Modal from "../Modal";
import * as XLSX from "xlsx";
import "./EmployeeDetails.css";

export default function EmployeeDetails() {
  const [employees, setEmployees] = useState([]);
  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const fileInputRef = useRef(null);
  const [viewMode, setViewMode] = useState("table");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  const [toast, setToast] = useState({ show: false, message: "", type: "" });

  const [form, setForm] = useState({
    empId: "",
    name: "",
    email: "",
    mobile: "",
    role: "",
    joiningDate: "",
    probationMonths: 6,
  });

  const [editingId, setEditingId] = useState(null);

  // Show toast notification
  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: "", type: "" });
    }, 3000);
  };

  const fetchEmployees = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/employees");
      setEmployees(res.data.employees || []);
    } catch (error) {
      console.error("Error fetching employees:", error);
      showToast("Error fetching employees", "error");
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleOpenAddModal = () => {
    setEditMode(false);
    setEditingId(null);
    setForm({
      empId: "",
      name: "",
      email: "",
      mobile: "",
      role: "",
      joiningDate: "",
      probationMonths: 6,
    });
    setOpen(true);
  };

  const handleOpenEditModal = (employee) => {
    setEditMode(true);
    setEditingId(employee._id);
    setForm({
      empId: employee.empId,
      name: employee.name,
      email: employee.email,
      mobile: employee.mobile,
      role: employee.role,
      joiningDate: employee.joiningDate.split('T')[0],
      probationMonths: employee.probationMonths || 6,
    });
    setOpen(true);
  };

  const saveEmployee = async () => {
    try {
      if (editMode) {
        await axios.put(`http://localhost:5000/api/employees/${editingId}`, form);
        showToast("Employee updated successfully!");
      } else {
        await axios.post("http://localhost:5000/api/employees", form);
        showToast("Employee added successfully!");
      }
      setOpen(false);
      fetchEmployees();
    } catch (error) {
      console.error("Error saving employee:", error);
      showToast(error.response?.data?.message || "Error saving employee", "error");
    }
  };

  const confirmDeleteEmployee = (employee) => {
    setEmployeeToDelete(employee);
    setShowDeleteConfirm(true);
  };

  const deleteEmployee = async () => {
    if (!employeeToDelete) return;

    try {
      await axios.delete(`http://localhost:5000/api/employees/${employeeToDelete._id}`);
      fetchEmployees();
      showToast(`Employee ${employeeToDelete.name} deleted successfully!`);
    } catch (error) {
      console.error("Error deleting employee:", error);
      showToast("Error deleting employee", "error");
    } finally {
      setShowDeleteConfirm(false);
      setEmployeeToDelete(null);
    }
  };

  const downloadExcel = () => {
    const data = employees.map(e => ({
      "Emp ID": e.empId,
      Name: e.name,
      Email: e.email,
      Mobile: e.mobile,
      Role: e.role,
      "Joining Date": new Date(e.joiningDate).toLocaleDateString('en-IN'),
      "Probation Months": e.probationMonths || 6,
      "Probation Status": e.probationStatus,
      "Remaining Days": e.remainingDays,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Employees");
    XLSX.writeFile(wb, "employees.xlsx");
    showToast("Excel file downloaded successfully!");
  };

  const handleFileImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        console.log("Excel Data:", jsonData);

        const formattedData = jsonData.map(item => {
          let joiningDate = item["Joining Date"];
          
          if (joiningDate) {
            if (typeof joiningDate === 'number') {
              const date = new Date(Math.round((joiningDate - 25569) * 86400 * 1000));
              joiningDate = date.toISOString().split('T')[0];
            } 
            else if (typeof joiningDate === 'string' && joiningDate.includes(' ')) {
              joiningDate = joiningDate.split(' ')[0];
            }
            else if (typeof joiningDate === 'string') {
              const parsedDate = new Date(joiningDate);
              if (!isNaN(parsedDate)) {
                joiningDate = parsedDate.toISOString().split('T')[0];
              }
            }
          } else {
            joiningDate = new Date().toISOString().split('T')[0];
          }

          return {
            empId: item["Emp ID"]?.toString() || "",
            name: item["Name"] || "",
            email: item["Email"] || "",
            mobile: item["Mobile"]?.toString() || "",
            role: item["Role"] || "",
            joiningDate: joiningDate,
            probationMonths: Number(item["Probation Months"]) || 6,
          };
        }).filter(emp => emp.empId && emp.name);

        const response = await axios.post("http://localhost:5000/api/employees/bulk/import", {
          employees: formattedData
        });

        fetchEmployees();

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        showToast(
          `${response.data.count || formattedData.length} employees imported successfully!` +
          (response.data.duplicates ? ` (${response.data.duplicates} duplicates skipped)` : "")
        );
      } catch (error) {
        console.error("Error importing file:", error);
        showToast(
          error.response?.data?.message || 
          "Error importing file. Please check the format and try again.", 
          "error"
        );
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.empId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatCardDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  // Download Excel Template
  const downloadTemplate = () => {
    const templateData = [{
      "Emp ID": "EMP001",
      "Name": "John Doe",
      "Email": "john@example.com",
      "Mobile": "9876543210",
      "Role": "Developer",
      "Joining Date": "2024-01-15",
      "Probation Months": 6
    }];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "employee_template.xlsx");
    showToast("Template downloaded successfully!");
  };

  return (
    <div className="EmployeeDetails">
      {/* Toast Notification */}
      {toast.show && (
        <div className={`EmployeeDetails-toast EmployeeDetails-toast-${toast.type}`}>
          {toast.message}
        </div>
      )}

      {/* Header Section */}
      <div className="EmployeeDetails-header">
        <h1>Employee Details</h1>
        
      </div>

      <div className="EmployeeDetails-topBar">
        <div className="EmployeeDetails-searchContainer">
          <input
            placeholder="Search employees by name, ID or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="EmployeeDetails-viewToggle">
            <button
              className={`EmployeeDetails-viewBtn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
              title="Table View"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="3" y1="9" x2="21" y2="9"></line>
                <line x1="3" y1="15" x2="21" y2="15"></line>
                <line x1="9" y1="3" x2="9" y2="21"></line>
                <line x1="15" y1="3" x2="15" y2="21"></line>
              </svg>
            </button>
            <button
              className={`EmployeeDetails-viewBtn ${viewMode === 'card' ? 'active' : ''}`}
              onClick={() => setViewMode('card')}
              title="Card View"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                <rect x="14" y="14" width="7" height="7" rx="1"></rect>
              </svg>
            </button>
          </div>
        </div>

        <div className="EmployeeDetails-actionButtons">
          <button 
            className="EmployeeDetails-templateBtn" 
            onClick={downloadTemplate}
            title="Download Template"
          >
            Template
          </button>
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileImport}
            accept=".xlsx, .xls"
            style={{ display: 'none' }}
            id="file-import"
          />
          <label htmlFor="file-import" className="EmployeeDetails-importBtn">
            Import
          </label>
          <button className="EmployeeDetails-exportBtn" onClick={downloadExcel}>Export</button>
          <button className="EmployeeDetails-addBtn" onClick={handleOpenAddModal}>Add Employee</button>
        </div>
      </div>

      {/* TABLE VIEW */}
      {viewMode === "table" && (
        <div className="EmployeeDetails-tableCard">
          <table className="EmployeeDetails-table">
            <thead>
              <tr>
                <th>Emp ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Role</th>
                <th>Joining Date</th>
                <th>Probation Months</th>
                <th>Remaining Days</th>
                <th>Probation</th>
                <th>Leaves</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan="10" className="EmployeeDetails-empty">
                    No employees found
                  </td>
                </tr>
              ) : (
                filteredEmployees.map(emp => (
                  <tr key={emp._id}>
                    <td>{emp.empId}</td>
                    <td>{emp.name}</td>
                    <td>{emp.email}</td>
                    <td>{emp.mobile}</td>
                    <td>{emp.role}</td>
                    <td>
                      {new Date(emp.joiningDate).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td>{emp.probationMonths || 6} months</td>
                    <td>
                      {emp.probationStatus === "Completed"
                        ? "—"
                        : `${emp.remainingDays} days`}
                    </td>
                    <td>
                      <span
                        className={
                          emp.probationStatus === "Completed"
                            ? "EmployeeDetails-done"
                            : "EmployeeDetails-progress"
                        }
                      >
                        {emp.probationStatus}
                      </span>
                    </td>
                    <td>{emp.leaveCount ?? (emp.leaves?.length ?? 0)}</td>
                    <td>
                      <div className="EmployeeDetails-actionIcons">
                        <button
                          className="EmployeeDetails-editIconBtn"
                          onClick={() => handleOpenEditModal(emp)}
                          title="Edit"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                        </button>
                        <button
                          className="EmployeeDetails-deleteIconBtn"
                          onClick={() => confirmDeleteEmployee(emp)}
                          title="Delete"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 6h18"></path>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path>
                            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            <line x1="10" y1="11" x2="10" y2="17"></line>
                            <line x1="14" y1="11" x2="14" y2="17"></line>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* CARD VIEW */}
      {viewMode === "card" && (
        <div className="EmployeeDetails-cardViewContainer">
          <div className="EmployeeDetails-cardContainer">
            {filteredEmployees.length === 0 ? (
              <div className="EmployeeDetails-emptyCard">
                No employees found
              </div>
            ) : (
              <div className="EmployeeDetails-cardGrid">
                {filteredEmployees.map(emp => (
                  <div className="EmployeeDetails-card" key={emp._id}>
                    <div className="EmployeeDetails-cardHeader">
                      <div className="EmployeeDetails-userIcon">
                        <div className="EmployeeDetails-iconCircle">
                          {emp.name.charAt(0)}
                        </div>
                      </div>

                      <div className="EmployeeDetails-cardTitle">
                        <div className="EmployeeDetails-nameContainer">
                          <h3 className="EmployeeDetails-cardName">{emp.name}</h3>
                          <p className="EmployeeDetails-cardRole">{emp.role}</p>
                          <p className="EmployeeDetails-cardIdCard">EMP ID: {emp.empId}</p>
                        </div>
                        <div className="EmployeeDetails-cardProbationBadge">
                          <span
                            className={
                              emp.probationStatus === "Completed"
                                ? "EmployeeDetails-done-badge"
                                : "EmployeeDetails-progress-badge"
                            }
                          >
                            {emp.probationStatus}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="EmployeeDetails-cardBody">
                      <div className="EmployeeDetails-cardDetails">
                        <div className="EmployeeDetails-detailRow">
                          <span className="EmployeeDetails-detailLabel">Email:</span>
                          <span className="EmployeeDetails-detailValue">{emp.email}</span>
                        </div>
                        <div className="EmployeeDetails-detailRow">
                          <span className="EmployeeDetails-detailLabel">Mobile:</span>
                          <span className="EmployeeDetails-detailValue">{emp.mobile}</span>
                        </div>
                        <div className="EmployeeDetails-detailRow">
                          <span className="EmployeeDetails-detailLabel">Joined:</span>
                          <span className="EmployeeDetails-detailValue">{formatCardDate(emp.joiningDate)}</span>
                        </div>
                        <div className="EmployeeDetails-detailRow">
                          <span className="EmployeeDetails-detailLabel">Probation:</span>
                          <span className="EmployeeDetails-detailValue">{emp.probationMonths || 6} months</span>
                        </div>
                      </div>

                      <div className="EmployeeDetails-remainingDays">
                        <span className="EmployeeDetails-remainingDaysLabel">
                          {emp.probationStatus === "Completed" ? "Probation Completed" : "Remaining Days"}
                        </span>
                        <span className="EmployeeDetails-remainingDaysValue">
                          {emp.probationStatus === "Completed" ? "✓" : `${emp.remainingDays} days`}
                        </span>
                      </div>
                    </div>

                    <div className="EmployeeDetails-cardFooter">
                      <div className="EmployeeDetails-cardActionIcons">
                        <button
                          className="EmployeeDetails-cardEditBtn"
                          onClick={() => handleOpenEditModal(emp)}
                          title="Edit"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                          Edit
                        </button>
                        <button
                          className="EmployeeDetails-cardDeleteBtn"
                          onClick={() => confirmDeleteEmployee(emp)}
                          title="Delete"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 6h18"></path>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path>
                            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            <line x1="10" y1="11" x2="10" y2="17"></line>
                            <line x1="14" y1="11" x2="14" y2="17"></line>
                          </svg>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add/Edit Employee Modal */}
      <Modal open={open} onClose={() => setOpen(false)}>
        <div className="EmployeeDetails-modalHeader">
          <h3>{editMode ? 'Edit Employee Information' : 'Add Employee'}</h3>
          <span onClick={() => setOpen(false)}>✕</span>
        </div>

        <div className="EmployeeDetails-formRow">
          <div className="EmployeeDetails-formGroup">
            <label>Employee ID *</label>
            <input
              placeholder="EMP001"
              value={form.empId}
              onChange={(e) => setForm({ ...form, empId: e.target.value })}
              required
            />
          </div>
          <div className="EmployeeDetails-formGroup">
            <label>Full Name *</label>
            <input
              placeholder="John Doe"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="EmployeeDetails-formRow">
          <div className="EmployeeDetails-formGroup">
            <label>Work Email *</label>
            <input
              placeholder="john@company.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              type="email"
            />
          </div>
          <div className="EmployeeDetails-formGroup">
            <label>Mobile Number</label>
            <input
              placeholder="+1234567890"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            />
          </div>
        </div>

        <div className="EmployeeDetails-formRow">
          <div className="EmployeeDetails-formGroup">
            <label>Role</label>
            <input
              placeholder="Senior Developer"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            />
          </div>
          <div className="EmployeeDetails-formGroup">
            <label>Joining Date *</label>
            <input
              type="date"
              value={form.joiningDate}
              onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="EmployeeDetails-formRow">
          <div className="EmployeeDetails-formGroup EmployeeDetails-fullWidth">
            <label>Probation Period</label>
            <div className="EmployeeDetails-probationInput">
              <input
                type="number"
                placeholder="Probation Months (default 6)"
                value={form.probationMonths}
                onChange={(e) => setForm({ ...form, probationMonths: e.target.value })}
                min="1"
                max="24"
              />
              <span className="EmployeeDetails-monthsLabel">months</span>
            </div>
          </div>
        </div>

        <div className="EmployeeDetails-modalButtons">
          <button className="EmployeeDetails-modalCancelBtn" onClick={() => setOpen(false)}>
            Cancel
          </button>
          <button className="EmployeeDetails-modalSaveBtn" onClick={saveEmployee}>
            {editMode ? 'Save Changes' : 'Add Employee'}
          </button>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)}>
        <div className="EmployeeDetails-deleteModal">
          <div className="EmployeeDetails-deleteHeader">
            <h3>Confirm Delete</h3>
            <span onClick={() => setShowDeleteConfirm(false)}>✕</span>
          </div>

          <div className="EmployeeDetails-deleteContent">
            <p>Are you sure you want to delete employee: <strong>{employeeToDelete?.name}</strong>?</p>
            <p>This action cannot be undone.</p>
          </div>

          <div className="EmployeeDetails-deleteButtons">
            <button
              className="EmployeeDetails-modalCancelBtn"
              onClick={() => setShowDeleteConfirm(false)}
            >
              Cancel
            </button>
            <button
              className="EmployeeDetails-modalDeleteBtn"
              onClick={deleteEmployee}
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}