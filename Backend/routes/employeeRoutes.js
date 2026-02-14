import express from "express";
import { 
  getEmployees, 
  addEmployee, 
  updateEmployee, 
  deleteEmployee, 
  bulkDeleteEmployees,
  bulkImportEmployees,
  bulkImportViaFile,
  getEmployeeLeaves,
  updateEmployeeLeaves,

} from "../controllers/employeeController.js";

const router = express.Router();

// GET all employees
router.get("/", getEmployees);

// ✅ Leaves APIs (LeaveManage CRUD)
router.get("/:id/leaves", getEmployeeLeaves);
router.put("/:id/leaves", updateEmployeeLeaves);

// POST add new employee
router.post("/", addEmployee);

// PUT update employee by ID
router.put("/:id", updateEmployee);

// DELETE single employee by ID
router.delete("/:id", deleteEmployee);

// DELETE bulk employees
router.delete("/bulk/delete", bulkDeleteEmployees);

// POST bulk import employees (JSON)
router.post("/bulk/import", bulkImportEmployees);
router.post("/bulk", bulkImportEmployees); // Alternative endpoint

router.post("/bulk/file", bulkImportViaFile); // File upload endpoint



export default router;