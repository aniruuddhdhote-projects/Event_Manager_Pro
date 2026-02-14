import Employee from "../models/Employee.js";
import XLSX from "xlsx";

// ✅ GET EMPLOYEES
export const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find();
    const today = new Date();

    const enriched = employees.map((emp) => {
      // If probationEndDate missing, calculate it
      if (!emp.probationEndDate) {
        const joiningDate = new Date(emp.joiningDate);
        const endDate = new Date(joiningDate);
        endDate.setMonth(endDate.getMonth() + (emp.probationMonths || 6));

        const remainingDays = Math.ceil(
          (endDate - today) / (1000 * 60 * 60 * 24)
        );

        return {
          ...emp.toObject(),
          remainingDays: remainingDays > 0 ? remainingDays : 0,
          probationStatus: today >= endDate ? "Completed" : "In Progress",
          leaves: emp.leaves || [],
          leaveCount: (emp.leaves || []).length,
        };
      }

      const remainingDays = Math.ceil(
        (emp.probationEndDate - today) / (1000 * 60 * 60 * 24)
      );

      return {
        ...emp.toObject(),
        remainingDays: remainingDays > 0 ? remainingDays : 0,
        probationStatus:
          today >= emp.probationEndDate ? "Completed" : "In Progress",
        leaves: emp.leaves || [],
        leaveCount: (emp.leaves || []).length,
      };
    });

    // ✅ Keep response same format if your frontend expects {employees: []}
    res.json({ employees: enriched });
  } catch (err) {
    console.error("GET EMPLOYEES ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

// ✅ ADD EMPLOYEE
export const addEmployee = async (req, res) => {
  try {
    const { joiningDate, probationMonths = 6 } = req.body;

    const endDate = new Date(joiningDate);
    endDate.setMonth(endDate.getMonth() + Number(probationMonths));

    const employee = await Employee.create({
      ...req.body,
      probationMonths,
      probationEndDate: endDate,
      leaves: req.body.leaves || [],
    });

    res.status(201).json(employee);
  } catch (err) {
    console.error("ADD EMPLOYEE ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

// ✅ UPDATE EMPLOYEE
export const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { joiningDate, probationMonths = 6 } = req.body;

    let updateData = { ...req.body };

    // Recalculate probation end date
    if (joiningDate) {
      const endDate = new Date(joiningDate);
      endDate.setMonth(endDate.getMonth() + Number(probationMonths));
      updateData.probationEndDate = endDate;
    }

    const updatedEmployee = await Employee.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedEmployee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.json(updatedEmployee);
  } catch (err) {
    console.error("UPDATE EMPLOYEE ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

// ✅ DELETE SINGLE EMPLOYEE
export const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedEmployee = await Employee.findByIdAndDelete(id);

    if (!deletedEmployee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.json({
      success: true,
      message: "Employee deleted successfully",
    });
  } catch (err) {
    console.error("DELETE EMPLOYEE ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

// ✅ BULK DELETE EMPLOYEES
export const bulkDeleteEmployees = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: "No employee IDs provided" });
    }

    const result = await Employee.deleteMany({ _id: { $in: ids } });

    res.json({
      success: true,
      message: `${result.deletedCount} employee(s) deleted successfully`,
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    console.error("BULK DELETE ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

// ✅ BULK IMPORT EMPLOYEES
export const bulkImportEmployees = async (req, res) => {
  try {
    const { employees } = req.body;

    if (!employees || !Array.isArray(employees)) {
      return res.status(400).json({ message: "No employee data provided" });
    }

    // Filter out empty rows and validate data
    const validEmployees = employees.filter(
      (emp) => emp.empId && emp.name && emp.email
    );

    if (validEmployees.length === 0) {
      return res.status(400).json({ message: "No valid employee data found" });
    }

    const employeesWithProbationEndDate = validEmployees.map((emp) => {
      // Fix date format
      let joiningDate = emp.joiningDate;

      // Convert different date formats to ISO
      if (joiningDate) {
        // If it's an Excel serial number
        if (typeof joiningDate === "number") {
          const date = new Date(
            Math.round((joiningDate - 25569) * 86400 * 1000)
          );
          joiningDate = date.toISOString().split("T")[0];
        }
        // If it contains time part
        else if (joiningDate.includes(" ")) {
          joiningDate = joiningDate.split(" ")[0];
        }
        // If it's already in YYYY-MM-DD format
        else if (!joiningDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
          // Try to parse other formats
          const parsedDate = new Date(joiningDate);
          if (!isNaN(parsedDate)) {
            joiningDate = parsedDate.toISOString().split("T")[0];
          }
        }
      } else {
        joiningDate = new Date().toISOString().split("T")[0];
      }

      const probationMonths = Number(emp.probationMonths) || 6;
      const endDate = new Date(joiningDate);
      endDate.setMonth(endDate.getMonth() + probationMonths);

      return {
        empId: emp.empId.toString(),
        name: emp.name,
        email: emp.email,
        mobile: emp.mobile?.toString() || "",
        role: emp.role || "",
        joiningDate: joiningDate,
        probationMonths: probationMonths,
        probationEndDate: endDate,
        leaves: emp.leaves || [],
      };
    });

    // Check for duplicates
    const existingEmpIds = await Employee.find({
      empId: { $in: employeesWithProbationEndDate.map((e) => e.empId) },
    }).select("empId");

    const existingIds = existingEmpIds.map((e) => e.empId);
    const newEmployees = employeesWithProbationEndDate.filter(
      (emp) => !existingIds.includes(emp.empId)
    );

    if (newEmployees.length === 0) {
      return res.status(400).json({
        message: "All employees already exist in database",
      });
    }

    const createdEmployees = await Employee.insertMany(newEmployees, {
      ordered: false, // Continue even if some fail
    });

    res.status(201).json({
      success: true,
      message: `${createdEmployees.length} employees imported successfully`,
      count: createdEmployees.length,
      duplicates: existingIds.length,
    });
  } catch (err) {
    console.error("BULK IMPORT ERROR:", err);

    // Handle duplicate key errors
    if (err.code === 11000) {
      return res.status(400).json({
        message: "Duplicate employee ID found. Please check your data.",
      });
    }

    res.status(500).json({
      message: err.message || "Error importing employees",
    });
  }
};

// ✅ BULK IMPORT VIA FILE (NEW)
export const bulkImportViaFile = async (req, res) => {
  try {
    if (!req.files || !req.files.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const file = req.files.file;
    const workbook = XLSX.read(file.data, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    const employees = jsonData.map((item) => ({
      empId: item["Emp ID"]?.toString() || "",
      name: item["Name"] || "",
      email: item["Email"] || "",
      mobile: item["Mobile"]?.toString() || "",
      role: item["Role"] || "",
      joiningDate: item["Joining Date"] || new Date().toISOString().split("T")[0],
      probationMonths: Number(item["Probation Months"]) || 6,
      leaves: [],
    }));

    const employeesWithProbationEndDate = employees.map((emp) => {
      const probationMonths = Number(emp.probationMonths) || 6;
      const endDate = new Date(emp.joiningDate);
      endDate.setMonth(endDate.getMonth() + probationMonths);

      return {
        ...emp,
        probationEndDate: endDate,
      };
    });

    const createdEmployees = await Employee.insertMany(employeesWithProbationEndDate);

    res.status(201).json({
      success: true,
      message: `${createdEmployees.length} employees imported successfully`,
      count: createdEmployees.length,
    });
  } catch (err) {
    console.error("BULK IMPORT VIA FILE ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

// ✅ Get leaves of a single employee
export const getEmployeeLeaves = async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) return res.status(404).json({ message: "Employee not found" });

    res.json({
      empId: emp.empId,
      leaves: emp.leaves || [],
      leaveCount: (emp.leaves || []).length,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error fetching employee leaves",
      error: err.message,
    });
  }
};


//update employee leaves

export const updateEmployeeLeaves = async (req, res) => {
  try {
    const { leaves } = req.body;

    console.log("PUT /:id/leaves body =>", leaves);

    const emp = await Employee.findById(req.params.id);
    if (!emp) return res.status(404).json({ message: "Employee not found" });

    // ✅ Convert fromDate safely (works for dd-mm-yyyy & yyyy-mm-dd)
    const safeLeaves = (leaves || []).map((l) => {
      let dt = l.fromDate;

      // if dd-mm-yyyy
      if (typeof dt === "string" && dt.split("-")[0]?.length === 2) {
        const [dd, mm, yyyy] = dt.split("-");
        dt = `${yyyy}-${mm}-${dd}`;
      }

      return {
        status: String(l.status || "").trim(),
        fromDate: new Date(dt),
        reason: l.reason || "",
      };
    });

    // ✅ remove invalid dates
    const finalLeaves = safeLeaves.filter(
      (l) => l.status && l.fromDate instanceof Date && !isNaN(l.fromDate)
    );

    emp.leaves = finalLeaves;
    await emp.save();

    res.json({
      message: "Leaves updated successfully",
      leaveCount: emp.leaves.length,
      leaves: emp.leaves,
    });
  } catch (err) {
    console.log("Update Leaves ERROR FULL:", err);
    res.status(500).json({
      message: "Error updating leaves",
      error: err.message,
    });
  }
};


