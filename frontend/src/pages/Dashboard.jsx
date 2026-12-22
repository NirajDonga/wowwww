import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowDownRight, Wallet, Receipt, Target, Bell, Plus, ArrowRight, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts";
import api from "../api";
import StatCard from "../components/StatCard";
import { money, dateLabel } from "../utils";
const palette = ["#36b37e","#5796e8","#e9ad55","#9b83df","#e47d8c","#55b9b1"];
export default function Dashboard({ user }) {
  const [data,setData]=useState(null),[error,setError]=useState("");
  useEffect(()=>{api.get("/dashboard").then(r=>setData(r.data)).catch(e=>setError(e.response?.data?.message||"Could not load dashboard."));},[]);
  const categories=data?.categories||[];
  return <div className="page-content">
    <div className="page-heading"><div><div className="eyebrow">MONDAY, YOUR MONEY AT A GLANCE</div><h1>Good to see you, {user.name.split(" ")[0]}.</h1><p>Here’s how your finances are looking this month.</p></div><Link className="btn btn-primary" to="/expenses"><Plus size={17}/> Add transaction</Link></div>
    {error&&<div className="error-banner">{error}</div>}
    <div className="stats-grid">
      <StatCard label="Spent this month" value={money(data?.monthTotal,user.currency)} note={`${data?.monthCount||0} transactions recorded`} icon={Wallet}/>
      <StatCard label="Total tracked" value={money(data?.allTimeTotal,user.currency)} note="Across all recorded expenses" icon={TrendingUp} tone="blue"/>
      <StatCard label="Active budgets" value={data?.budgetCount??"—"} note="For the current month" icon={Receipt} tone="amber"/>
      <StatCard label="Savings goals" value={data?.activeGoals??"—"} note="Goals in progress" icon={Target} tone="purple"/>
    </div>
    <div className="dashboard-grid">
      <section className="panel chart-panel"><div className="panel-heading"><div><h2>Spending by category</h2><p>Current month breakdown</p></div><Link to="/expenses" className="text-link">View transactions <ArrowRight size={14}/></Link></div>
        {categories.length ? <div className="donut-wrap"><ResponsiveContainer width="58%" height={230}><PieChart><Pie data={categories} dataKey="value" nameKey="name" innerRadius={65} outerRadius={94} paddingAngle={3}>{categories.map((x,i)=><Cell key={x.name} fill={palette[i%palette.length]}/>)}</Pie><Tooltip formatter={v=>money(v,user.currency)}/></PieChart></ResponsiveContainer><div className="legend">{categories.slice(0,6).map((x,i)=><div className="legend-row" key={x.name}><span className="legend-dot" style={{background:palette[i%palette.length]}}/><span>{x.name}</span><b>{money(x.value,user.currency)}</b></div>)}</div></div> : <div className="empty-state"><div className="empty-icon"><Receipt/></div><b>No spending data yet</b><span>Add an expense to see your category breakdown.</span><Link to="/expenses" className="text-link">Add your first expense</Link></div>}
      </section>
      <section className="panel insight-panel"><div className="panel-heading"><div><h2>Money snapshot</h2><p>A quick look at your activity</p></div><span className="soft-icon"><TrendingUp size={18}/></span></div><div className="snapshot-total">{money(data?.monthTotal,user.currency)}</div><span className="muted small">Total outflow this month</span><div className="snapshot-divider"/><div className="snapshot-row"><span><span className="mini-dot green-dot"/> Transactions</span><b>{data?.monthCount||0}</b></div><div className="snapshot-row"><span><span className="mini-dot purple-dot"/> Active goals</span><b>{data?.activeGoals||0}</b></div><div className="snapshot-row"><span><span className="mini-dot amber-dot"/> Budgets set</span><b>{data?.budgetCount||0}</b></div><Link to="/budgets" className="btn btn-soft btn-full">Review your budgets <ArrowRight size={16}/></Link></section>
    </div>
    <section className="panel transactions-panel"><div className="panel-heading"><div><h2>Recent transactions</h2><p>Your latest recorded expenses</p></div><Link to="/expenses" className="text-link">See all <ArrowRight size={14}/></Link></div>
      {data?.recent?.length ? <div className="table-wrap"><table><thead><tr><th>DESCRIPTION</th><th>CATEGORY</th><th>DATE</th><th className="align-right">AMOUNT</th></tr></thead><tbody>{data.recent.map(x=><tr key={x._id}><td><div className="transaction-name"><span className="transaction-symbol">{x.category?.[0]||"E"}</span><div><b>{x.description}</b><small>{x.merchant||"Personal expense"}</small></div></div></td><td><span className="category-pill">{x.category}</span></td><td>{dateLabel(x.date)}</td><td className="align-right amount-cell">−{money(x.amount,x.currency||user.currency)}</td></tr>)}</tbody></table></div>:<div className="empty-inline">Your recent transactions will appear here.</div>}
    </section>
  </div>;
}
