import { useState } from "react";
import { NavLink, Routes, Route, useNavigate } from "react-router-dom";
import { LayoutDashboard, Receipt, Wallet, Target, Bell, LogOut, Menu, X, CircleUserRound } from "lucide-react";
import api from "../api";
import Dashboard from "../pages/Dashboard";
import Expenses from "../pages/Expenses";
import Budgets from "../pages/Budgets";
import Goals from "../pages/Goals";
import Notifications from "../pages/Notifications";

const links = [
  ["/", "Overview", LayoutDashboard], ["/expenses", "Transactions", Receipt],
  ["/budgets", "Budgets", Wallet], ["/goals", "Savings goals", Target],
  ["/notifications", "Notifications", Bell]
];
export default function AppShell({ user, onLogout }) {
  const [open, setOpen] = useState(false), navigate = useNavigate();
  const logout = async () => { try { await api.post("/auth/logout"); } finally { onLogout(); navigate("/login"); } };
  return <div className="app-layout">
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="brand"><span className="brand-mark">W</span><span>wealthwise</span><button className="mobile-close" onClick={() => setOpen(false)}><X size={18}/></button></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{links.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === "/"} onClick={() => setOpen(false)} className={({isActive}) => `nav-link ${isActive ? "active" : ""}`}><Icon size={18}/>{label}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="user-mini"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div className="user-info"><strong>{user.name}</strong><small>{user.email}</small></div></div><button className="nav-link logout" onClick={logout}><LogOut size={18}/>Sign out</button></div>
    </aside>
    {open && <div className="scrim" onClick={() => setOpen(false)}/>}
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={() => setOpen(true)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>Personal finance</b></div><div className="topbar-right"><span className="status-dot"/> All changes saved <div className="top-avatar"><CircleUserRound size={20}/></div></div></header>
      <div className="page-container"><Routes>
        <Route path="/" element={<Dashboard user={user}/>}/>
        <Route path="/expenses" element={<Expenses/>}/>
        <Route path="/budgets" element={<Budgets/>}/>
        <Route path="/goals" element={<Goals/>}/>
        <Route path="/notifications" element={<Notifications/>}/>
        <Route path="*" element={<Dashboard user={user}/>}/>
      </Routes></div>
    </main>
  </div>;
}
