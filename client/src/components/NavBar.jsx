import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function NavBar() {
  const { user, logout } = useAuth();
  return (
    <nav style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
      <Link to="/">Home</Link>
      <Link to="/dashboard">Dashboard</Link>
      <div style={{ marginLeft: "auto" }} />
      {user ? (
        <>
          <span>{user.email}</span>
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  );
}