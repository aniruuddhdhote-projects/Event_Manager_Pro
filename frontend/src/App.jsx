import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./layout/MainLayout";
import Dashboard from "./pages/Dashboard.jsx";
import TeamManage from "./components/TeamManage/TeamManage.jsx";
import ProjectDetails from "./components/TeamManage/Project/ProjectDetails.jsx";
import EmployeeDetails from "./components/EmployeeDetails/EmployeeDetails.jsx";
import Profile from "./components/Profile/Profile.jsx";
import Calendar from "./components/Calender/Calendar.jsx";
import MemberDetails from "./components/TeamManage/Members/MemberDetails.jsx";
import Login from "./pages/Login.jsx";
import LeaveManage from "./components/LeaveManage/LeaveManage.jsx";
import Signup from "./pages/signup.jsx";

function App() {
  return (
    <Routes>
      {/* Redirect root to dashboard */}
      <Route path="/" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<MainLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/team" element={<TeamManage />} />
        <Route path="/projects/:projectId" element={<ProjectDetails />} />
        <Route path="/employee-details" element={<EmployeeDetails />} />
        <Route path="/leave-manage" element={<LeaveManage />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/member/:memberId" element={<MemberDetails />} />
        <Route path="/projects/:projectId/members/:memberId" element={<MemberDetails />} />
        
        
        

      </Route>
    </Routes>
  );
}

export default App;
