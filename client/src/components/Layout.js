// components/Layout.js - UPDATED with AreaNames + On Boarding User (admin only) + App.css theme
"use client";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Home,
  Map,
  MapPin,
  Settings,
  Wrench,
  LogOut,
  Menu,
  X,
  Building2,
  MapPinned, // Added for Area Names icon
  UserPlus, // Added for On Boarding User icon
} from "lucide-react";
import useUserStore from "../store/adminStore";

const Layout = ({ children }) => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [theme, setTheme] = useState(
    () => localStorage.getItem("cable-network-theme") || "matte",
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("cable-network-theme", theme);
  }, [theme]);


  const { setUser } = useUserStore();
  const user = useUserStore((state) => state.user);

  useEffect(() => {
    const storedUser = localStorage.getItem("auth");
    if (storedUser) setUser(JSON.parse(storedUser));
  }, [setUser]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // ✅ Check if the current user has admin role
  const isAdmin = user?.role === "admin";

  // ✅ UPDATED: Added AreaNames + On Boarding User (admin only) to navigation
  const navigationItems = [
    { path: "/dashboard", label: "Home", icon: Home },
    { path: "/network-map", label: "Network Map", icon: Map },
    { path: "/locations", label: "Locations", icon: MapPin },
    { path: "/hubs", label: "Hubs", icon: Building2 },
    { path: "/area-names", label: "Area Names", icon: MapPinned },
    { path: "/services", label: "Services", icon: Settings },
    { path: "/service-types", label: "Service Types", icon: Wrench },
    // ← NEW: only visible to admins
    ...(isAdmin
      ? [
          {
            path: "/onboarding-user",
            label: "On Boarding User",
            icon: UserPlus,
          },
        ]
      : []),
  ];

  const ThemeSwitcher = () => (
  <select
    aria-label="Choose application theme"
    value={theme}
    onChange={(e) => setTheme(e.target.value)}
    className="app-theme-select"
  >
    <option value="matte">Matte Stone</option>
    <option value="slate">Cool Slate</option>
    <option value="graphite">Dark Graphite</option>
  </select>
);

  return (
    <div className="flex h-screen bg-app">
      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <nav
        className={`
          app-sidebar fixed lg:relative z-30 h-full
          border-r shadow-[3px_0_16px_rgba(45,42,35,0.045)]
          transition-all duration-300 ease-in-out
          ${
            isSidebarOpen
              ? "w-64 translate-x-0"
              : "w-16 lg:w-20 -translate-x-full lg:translate-x-0"
          }
        `}

      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b border-[#d5d2c9] bg-[#e9e7e0]">
            <div className="flex items-center justify-between">
              {isSidebarOpen && (
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-[#354454]">
                    Cable Network
                  </h2>
                  <p className="text-xs font-medium text-[#777a74]">
                    Management System
                  </p>
                </div>
              )}
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 rounded-lg hover-app-surface-alt transition-colors text-app-secondary"
              >
                {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {/* Navigation Menu */}
          <ul className="flex-1 py-4 space-y-1 overflow-y-auto">
            {navigationItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <li key={item.path} className="relative">
                  <button
                    className={`
                      w-full flex items-center px-4 py-3 transition-all duration-200 relative group
                      ${
                        isActive
                          ? "app-sidebar-item active"
                          : "app-sidebar-item"
                      }
                      ${
                        isSidebarOpen
                          ? "justify-start space-x-3"
                          : "justify-center"
                      }
                    `}
                    onClick={() => navigate(item.path)}
                  >
                    <IconComponent size={20} />
                    {isSidebarOpen && (
                      <span className="text-sm font-semibold tracking-wide">{item.label}</span>
                    )}

                    {/* Tooltip above the icon for collapsed state */}
                    {!isSidebarOpen && (
                      <div
                        // className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full mb-2 px-2 py-1 bg-app-primary text-white text-sm rounded opacity-0 pointer-events-none transition-opacity duration-200 group-hover:opacity-100 z-40 whitespace-nowrap"
                        className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full mb-2 px-3 py-1.5 bg-[#394957] text-[#f3f1eb] text-sm font-medium rounded-lg opacity-0 pointer-events-none transition-opacity duration-200 group-hover:opacity-100 z-40 whitespace-nowrap shadow-md"
                        style={{ backgroundColor: "var(--text-primary)" }}
                      >
                        {item.label}
                        {/* Tooltip arrow */}
                        <div
                          className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent"
                          style={{ borderTopColor: "#394957" }}
                        >
                        </div>
                      </div>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Footer */}
          <div className="border-t border-[#d5d2c9] bg-[#e9e7e0] p-4">
            {isSidebarOpen ? (
              <div className="space-y-3">
                <div className="text-sm text-[#72766f]">
                 <p>Welcome,</p>
                 <p className="font-semibold text-[#354454] truncate">
                   {currentUser?.username}
                 </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center rounded-lg px-3 py-2 text-[#a35e58] font-semibold transition-colors hover:bg-[#eee2df]"
                  style={{ backgroundColor: "transparent" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "#fef2f2")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "transparent")
                  }
                >
                  <LogOut size={18} />
                  <span className="ml-2 font-medium">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-4">
                {/* User Avatar with Tooltip above */}
                <div className="relative group">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ccd5dc] bg-[#dce3e8]">
                    <span className="text-sm font-bold text-[#405f80]">
                      {currentUser?.username?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div
                    className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-white text-sm rounded opacity-0 pointer-events-none transition-opacity duration-200 group-hover:opacity-100 z-40 whitespace-nowrap"
                    style={{ backgroundColor: "var(--text-primary)" }}
                  >
                    Welcome, {currentUser?.username}
                    {/* Tooltip arrow */}
                    <div
                      className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent"
                      style={{ borderTopColor: "var(--text-primary)" }}
                    ></div>
                  </div>
                </div>

                {/* Logout Button with Tooltip above */}
                <button
                  onClick={handleLogout}
                  className="relative group rounded-lg p-2 text-[#a35e58] transition-colors hover:bg-[#eee2df]"
                >
                  <LogOut size={18} />
                  <div
                    className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-white text-sm rounded opacity-0 pointer-events-none transition-opacity duration-200 group-hover:opacity-100 z-40 whitespace-nowrap"
                    style={{ backgroundColor: "var(--text-primary)" }}
                  >
                    Logout
                    {/* Tooltip arrow */}
                    <div
                      className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent"
                      style={{ borderTopColor: "var(--text-primary)" }}
                    ></div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main
        className={`
        flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out
        ${isSidebarOpen ? "lg:ml-0" : "lg:ml-0"}
      `}
      >
        {/* Mobile Header */}
        <header className="lg:hidden border-b border-[#d8d4ca] bg-[#f0eee8] p-4 shadow-[0_2px_8px_rgba(45,42,35,0.035)]">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="rounded-lg p-2 text-app-secondary hover-app-surface-alt"
            >
              <Menu size={20} />
            </button>
          
            <h1 className="text-base font-semibold text-app-primary">
              Cable Network
            </h1>
          
            <ThemeSwitcher />
          </div>
        </header>

        {/* Desktop Header */}
        <header className="hidden lg:block border-b border-[#d8d4ca] bg-[#f0eee8] px-6 py-4 shadow-[0_2px_8px_rgba(45,42,35,0.035)]">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-xl font-semibold tracking-tight text-app-primary">
              Silver Star Network Management - Developed by SoloCompilers
            </h1>
          
            <div className="flex items-center gap-3">
              <ThemeSwitcher />
          
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="rounded-lg p-2 text-app-secondary hover-app-surface-alt transition-colors"
                title="Toggle sidebar"
              >
                {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="app-page flex-1 overflow-auto p-4 lg:p-6"> {children}</div>
      </main>
    </div>
  );
};

export default Layout;
