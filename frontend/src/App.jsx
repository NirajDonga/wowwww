import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import api from "./api";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AppShell from "./components/AppShell";

export default function App() {
  const [user, setUser] = useState(null), [checking, setChecking] = useState(true);
  const refreshUser = async () => {
    try { const { data } = await api.get("/auth/me"); setUser(data.user); }
    catch { setUser(null); }
    finally { setChecking(false); }
  };
  useEffect(() => { refreshUser(); }, []);
  if (checking) return <div className="screen-center"><div className="spinner"/>Loading Wealthwise…</div>;
  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/" /> : <Login onLogin={refreshUser} />} />
    <Route path="/register" element={user ? <Navigate to="/" /> : <Register onRegister={refreshUser} />} />
    <Route path="/*" element={user ? <AppShell user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" />} />
  </Routes>;
}
