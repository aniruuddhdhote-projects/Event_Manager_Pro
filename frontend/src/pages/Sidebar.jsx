import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import {
  FiHome,
  FiCalendar,
  FiUsers,
  FiUser,
  FiLogOut,
  FiMenu,
  FiX,
  FiUserCheck,
  FiBriefcase
} from "react-icons/fi";
import "./SideBar.css";

const SideBar = () => {
  const location = useLocation();

  const menuItems = [
    { id: 1, name: "Dashboard", icon: <FiHome />, path: "/dashboard" },
    { id: 2, name: "Calendar", icon: <FiCalendar />, path: "/calendar" },
    { id: 3, name: "Team Manage", icon: <FiUsers />, path: "/team" },
    { id: 4, name: "Employee Details", icon: <FiUserCheck />, path: "/employee-details" },
    { id: 5, name: "Leave Manage", icon: <FiBriefcase />, path: "/leave-manage" },

    { id: 6, name: "Profile", icon: <FiUser />, path: "/profile" },
  ];

  const [isMobile, setIsMobile] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");   // 🔐 token delete
    navigate("/");                 // 🔁 login page
  };


  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      setIsSidebarOpen(!mobile);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return (
    <>
      {/* Mobile hamburger */}
      {isMobile && !isSidebarOpen && (
        <button
          className="mobile-menu-toggle"
          onClick={() => setIsSidebarOpen(true)}
        >
          <FiMenu size={22} />
        </button>
      )}

      {/* SIDEBAR ONLY (NO LAYOUT, NO OUTLET) */}
      <aside className={`sidebar ${isSidebarOpen ? "open" : ""}`}>
        {isMobile && (
          <button
            className="close-sidebar"
            onClick={() => setIsSidebarOpen(false)}
          >
            <FiX size={22} />
          </button>
        )}

        {/* LOGO */}
        <div className="sidebar-header">
          <div className="logo-icon-box">
            <FiCalendar className="logo-icon-svg" />
          </div>
          <div className="logo-text-block">
            <div className="logo-title">Event Manager Pro</div>
            <div className="logo-subtitle">Edition</div>
          </div>
        </div>

        {/* MENU */}
        <nav className="menu-items">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.id}
                to={item.path}
                className={`menu-item ${isActive ? "active" : ""}`}
                onClick={() => isMobile && setIsSidebarOpen(false)}
              >
                <span className="menu-icon">
                  {React.cloneElement(item.icon, { size: 20 })}
                </span>
                <span className="menu-label">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* FOOTER */}
        <div className="sidebar-footer">
          <div className="logout-button" onClick={logout}>
            <FiLogOut size={20} />
            <span>Logout</span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default SideBar;
