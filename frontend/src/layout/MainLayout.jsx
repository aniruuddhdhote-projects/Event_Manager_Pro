import { Outlet } from "react-router-dom";
import Sidebar from "../pages/Sidebar.jsx";
import Login from "../pages/Login.jsx";

 <Login />
const MainLayout = () => {
  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <main
        style={{
          marginLeft: "260px",
          width: "100%",
          minHeight: "100vh",
        }}
      >
        <Outlet />
      </main>
    </div>
  );
};


export default MainLayout;
