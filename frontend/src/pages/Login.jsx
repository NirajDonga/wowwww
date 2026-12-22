import { useState } from "react";
import { Link } from "react-router-dom";
import { Wallet, ArrowRight } from "lucide-react";
import api from "../api";
export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" }), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const submit = async e => { e.preventDefault(); setError(""); setBusy(true); try { await api.post("/auth/login", form); await onLogin(); } catch (e) { setError(e.response?.data?.message || "Unable to sign in."); } finally { setBusy(false); } };
  return <AuthFrame title="Welcome back" subtitle="Sign in to continue managing your money."><form onSubmit={submit} className="form-stack"><label>Email address<input type="email" required autoComplete="email" placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Password<input type="password" required autoComplete="current-password" placeholder="Your password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>{error && <div className="error-banner">{error}</div>}<button className="btn btn-primary btn-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <ArrowRight size={17}/></button></form><p className="auth-foot">New to Wealthwise? <Link to="/register">Create an account</Link></p></AuthFrame>;
}
export function AuthFrame({ title, subtitle, children }) { return <div className="auth-page"><div className="auth-brand"><span className="brand-mark">W</span> wealthwise</div><div className="auth-card"><div className="auth-icon"><Wallet size={24}/></div><h1>{title}</h1><p>{subtitle}</p>{children}</div><div className="auth-caption">A clearer picture of your financial life.</div></div>; }
