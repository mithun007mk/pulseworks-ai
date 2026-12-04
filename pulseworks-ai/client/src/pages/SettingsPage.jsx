import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="simple-page">
      <h1 className="page-title">Settings</h1>
      <div className="detail-card settings-card">
        <div className="settings-row">
          <span className="muted-text">Name</span>
          <strong>{user?.name}</strong>
        </div>
        <div className="settings-row">
          <span className="muted-text">Email</span>
          <strong>{user?.email}</strong>
        </div>
        <div className="settings-row">
          <span className="muted-text">Assigned Role</span>
          <span className={`role-chip role-${user?.role}`}>{user?.role}</span>
        </div>
        <div className="settings-actions">
          <button type="button" className="btn-danger" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
