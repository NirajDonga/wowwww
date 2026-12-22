import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../api";
import { AuthFrame } from "./Login";
export default function Register({ onRegister }) {
  const [form,setForm]=useState({name:"",email:"",password:""}),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const submit=async e=>{e.preventDefault();setError("");setBusy(true);try{await api.post("/auth/register",form);await onRegister();}catch(e){setError(e.response?.data?.message||"Unable to create account.");}finally{setBusy(false);}};
  return <AuthFrame title="Create your account" subtitle="Start building healthier money habits."><form onSubmit={submit} className="form-stack"><label>Full name<input required maxLength="80" placeholder="Your name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Email address<input type="email" required placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Password<input type="password" required minLength="8" placeholder="At least 8 characters" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>{error&&<div className="error-banner">{error}</div>}<button className="btn btn-primary btn-full" disabled={busy}>{busy?"Creating account…":"Create account"} <ArrowRight size={17}/></button></form><p className="auth-foot">Already have an account? <Link to="/login">Sign in</Link></p></AuthFrame>;
}
