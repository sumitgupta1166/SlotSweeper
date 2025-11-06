import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { token, user, logout } = useAuth();
  const nav = useNavigate();

  const handleLogout = async () => {
    await logout();
    nav("/login");
  };

  return (
    <header className="bg-blue-300 border-b">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-white font-bold">SS</div>
          <div>
            <h1 className="text-lg font-semibold">SlotSwapper</h1>
            <p className="text-xs text-slate-500">Peer-to-peer slot swapping</p>
          </div>
        </Link>

        <nav className="flex items-center gap-3">
          <Link to="/marketplace" className="text-sm">Marketplace</Link>
          <Link to="/dashboard" className="text-sm">My Events</Link>
          <Link to="/requests" className="text-sm">Requests</Link>

          {token ? (
            <div className="flex items-center gap-3 ml-4">
              <div className="text-sm text-slate-700">{user?.name}</div>
              <button className="btn  text-white bg-blue-500" onClick={handleLogout}>Logout</button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn border px-3 py-1 rounded">Login</Link>
              <Link to="/signup" className="btn bg-primary text-white">Sign up</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
