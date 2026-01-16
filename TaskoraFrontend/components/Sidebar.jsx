"use client";
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../src/context/AuthContext";

const Sidebar = () => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const menuItems = [
    { path: "/Dashboard", label: "Dashboard", icon: "📊" },
    { path: "/projects", label: "Projects", icon: "📁" },
    { path: "/my-tasks", label: "My Tasks", icon: "✓" },
    { path: "/invitations", label: "Invitations", icon: "📬" },
    // { path: "/team", label: "Team", icon: "👥" },
    { path: "/Assistant", label: "AI Assistant", icon: "🤖" },
  ];

  return (
    <aside className="w-64 bg-gradient-to-b from-blue-600 to-blue-800 text-white h-screen flex flex-col shadow-lg">
      {/* Logo */}
      <div className="p-6 border-b border-blue-500">
        <h1 className="text-2xl font-bold">TaskOra</h1>
        <p className="text-blue-200 text-sm">Project Management</p>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-blue-500">
        <p className="text-sm text-blue-100">Welcome,</p>
        <p className="font-semibold text-white">{user?.fullName || "User"}</p>
        <p className="text-xs text-blue-200">@{user?.username || "username"}</p>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              isActive(item.path)
                ? "bg-white text-blue-600 font-semibold shadow-md"
                : "text-blue-100 hover:bg-blue-500 hover:text-white"
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-blue-500">
        <button
          onClick={() => {
            logout();
            window.location.href = "/login";
          }}
          className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-medium transition"
        >
          🚪 Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;