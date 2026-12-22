import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import api from "../api";
import { dateLabel } from "../utils";
export default function Notifications(){
 const [items,setItems]=useState([]),[error,setError]=useState("");
 const load=()=>api.get("/notifications").then(r=>setItems(r.data.items)).catch(e=>setError(e.response?.data?.message||"Unable to load notifications."));
 useEffect(()=>{load();},[]);
 const mark=async id=>{await api.patch(`/notifications/${id}/read`);load();};
 const all=async()=>{await api.patch("/notifications/read-all");load();};
 return <div className="page-content"><div className="page-heading"><div><div className="eyebrow">STAY IN THE LOOP</div><h1>Notifications</h1><p>Important updates about your finances.</p></div><button className="btn btn-outline" onClick={all}><CheckCheck size={16}/> Mark all read</button></div>{error&&<div className="notice-banner">{error}</div>}<div className="panel notification-list">{items.map(n=><div className={`notification-row ${n.read?"read":""}`} key={n._id}><span className="notification-icon"><Bell size={18}/></span><div className="notification-copy"><b>{n.title}</b><p>{n.message}</p><small>{dateLabel(n.createdAt)}</small></div>{!n.read&&<button className="btn btn-soft btn-small" onClick={()=>mark(n._id)}>Mark read</button>}</div>)}{!items.length&&<div className="empty-state"><div className="empty-icon"><Bell/></div><b>You're all caught up</b><span>New budget alerts and updates will appear here.</span></div>}</div></div>;
}
