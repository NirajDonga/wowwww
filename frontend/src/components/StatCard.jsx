export default function StatCard({ label, value, note, icon: Icon, tone = "green" }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon size={18}/></span></div><strong className="stat-value">{value}</strong><small>{note}</small></div>;
}
