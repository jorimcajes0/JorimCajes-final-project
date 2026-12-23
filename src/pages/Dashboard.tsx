import { useMemo } from 'react';
import { Users, UserCheck, UserX, Building2, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { getEmployees } from '../lib/data';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const employees = useMemo(() => getEmployees(), []);
  const active = employees.filter(e => e.status === 'Active').length;
  const departments = new Set(employees.map(e => e.department)).size;

  const stats = [
    { label: 'Total employees', value: employees.length, icon: Users, tone: 'blue', sub: 'Current records' },
    { label: 'Active employees', value: active, icon: UserCheck, tone: 'green', sub: 'Current records' },
    { label: 'Inactive employees', value: employees.length - active, icon: UserX, tone: 'orange', sub: 'Current records' },
    { label: 'Departments', value: departments, icon: Building2, tone: 'purple', sub: 'Current records' },
    { label: 'Security Status', value: 'Protected', icon: ShieldCheck, tone: 'green', sub: `2FA & RBAC · Login ${user?.lastLogin || 'Active'}` },
  ];

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="muted">Here is what is happening in your organization.</p>
        </div>
        <Link className="primary link-button" to="/employees">View employees <ArrowUpRight size={16} /></Link>
      </div>
      <section className="stats-grid" style={{ gridTemplateColumns: 'repeat(5, minmax(0, 1fr))' }}>
        {stats.map(s => (
          <article className="stat-card" key={s.label}>
            <div className={`stat-icon ${s.tone}`}><s.icon size={20} /></div>
            <p>{s.label}</p>
            <strong>{s.value}</strong>
            <small>{s.sub}</small>
          </article>
        ))}
      </section>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Recent employees</h2>
            <p className="muted">Latest employee records in the system</p>
          </div>
          <Link to="/employees" className="text-link">View all →</Link>
        </div>
        <EmployeeTable rows={employees.slice(0, 5)} />
      </section>
      <div className="notice">
        <span>✦</span>
        <div>
          <b>PeopleDesk Security Active</b>
          <p>Protected by Two-Factor Authentication (2FA), Role-Based Access Control (RBAC), and real-time Audit Logs.</p>
        </div>
      </div>
    </>
  );
}

function EmployeeTable({ rows }: { rows: ReturnType<typeof getEmployees> }) {
  return (
    <div className="table-scroll">
      <table>
        <thead><tr><th>EMPLOYEE</th><th>DEPARTMENT</th><th>POSITION</th><th>STATUS</th></tr></thead>
        <tbody>
          {rows.map(e => (
            <tr key={e.id}>
              <td><b>{e.name}</b><small className="cell-sub">{e.email}</small></td>
              <td>{e.department}</td>
              <td>{e.position}</td>
              <td><span className={`status ${e.status.toLowerCase()}`}>{e.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p className="empty">No employee records yet.</p>}
    </div>
  );
}
