import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, searchQuery, setSearchQuery, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const initials = (user?.name || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="top-navbar">
      <Link to="/tasks" className="brand-mark">
        PulseWorks
      </Link>

      <div className="navbar-search-wrap">
        <input
          type="text"
          className="navbar-search"
          placeholder="Search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Global search"
        />
      </div>

      <div className="navbar-right">
        <span className={`role-chip role-${user?.role || "member"}`}>
          {user?.role}
        </span>
        <div className="avatar-menu-wrap">
          <button
            type="button"
            className="avatar-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            title={user?.email}
            aria-label="User profile menu"
          >
            {initials}
          </button>
          {menuOpen && (
            <div className="avatar-dropdown">
              <div className="dropdown-user-info">
                <strong>{user?.name}</strong>
                <span>{user?.email}</span>
              </div>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/settings");
                }}
              >
                Settings
              </button>
              <button
                type="button"
                className="dropdown-item danger"
                onClick={handleLogout}
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
