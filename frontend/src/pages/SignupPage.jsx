import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function SignupPage() {
  const nav = useNavigate();
  const { login } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await api.post("/auth/signup", { name, email, password });
      login({ token: res.data.token, user: res.data.user });
      nav("/dashboard");
    } catch (error) {
      setErr(error?.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto card">
      <h2 className="text-xl font-semibold mb-2">Sign up</h2>
      {err && <div className="text-red-600">{err}</div>}
      <form className="space-y-3" onSubmit={submit}>
        <input value={name} onChange={(e)=>setName(e.target.value)} className="w-full border rounded px-3 py-2" placeholder="Full name" />
        <input value={email} onChange={(e)=>setEmail(e.target.value)} className="w-full border rounded px-3 py-2" placeholder="Email" />
        <input value={password} onChange={(e)=>setPassword(e.target.value)} className="w-full border rounded px-3 py-2" placeholder="Password" type="password" />
        <button disabled={loading} className="btn bg-blue-500 text-white w-full">{loading ? "Signing..." : "Create account"}</button>
      </form>
    </div>
  );
}
