import { useState } from 'react';
import type { FormEvent } from 'react';
import { Plus, UserCog, X, ShieldCheck, Trash2 } from 'lucide-react';
import type { User } from '../lib/data';
import { getUsers, saveUsers, getAuditLogs, clearAuditLogs, addAuditLog } from '../lib/data';
import { useAuth } from '../context/AuthContext';

export default function Users() {
  const { user } = useAuth();
  const [rows, setRows] = useState(getUsers);
  const [logs, setLogs] = useState(getAuditLogs);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<User['role']>('HR Staff');
  const [error, setError] = useState('');

  function add(e: FormEvent) {
    e.preventDefault();
    if (rows.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      setError('This email address is already registered.');
      return;
    }
    const newId = `USR-${String(Date.now()).slice(-6)}`;
    const next = [...rows, { id: newId, name, email, role, status: 'Active' as const }];
    setRows(next);
    saveUsers(next);
    addAuditLog(user?.name || 'Admin', user?.role || 'Administrator', 'ADD_USER', `Added user ${name} (${role})`, 'warning');
    setLogs(getAuditLogs());
    setOpen(false);
    setName('');
    setEmail('');
    setRole('HR Staff');
    setError('');
  }

  function handleClearLogs() {
    if (window.confirm('Clear security audit logs?')) {
      clearAuditLogs();
      addAuditLog(user?.name || 'Admin', user?.role || 'Administrator', 'CLEAR_LOGS', 'Cleared audit log history', 'warning');
      setLogs(getAuditLogs());
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ACCESS CONTROL & SECURITY</p>
          <h1>Users & Security</h1>
          <p className="muted">Manage system user roles and monitor security audit logs.</p>
        </div>
        <button className="primary" onClick={() => setOpen(true)}><Plus size={17} /> Add user</button>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div><h2>System users</h2><p className="muted">{rows.length} registered accounts</p></div>
          <div className="user-badge"><UserCog size={18} /></div>
        </div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>USER</th><th>ROLE</th><th>STATUS</th></tr></thead>
            <tbody>
              {rows.map(u => (
                <tr key={u.id}>
                  <td><b>{u.name}</b><small className="cell-sub">{u.id} · {u.email}</small></td>
                  <td>{u.role}</td>
                  <td><span className={`status ${u.status.toLowerCase()}`}>{u.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div><h2>Security Audit Logs</h2><p className="muted">Real-time record of sign-ins, failed attempts, and data changes</p></div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button className="secondary" onClick={handleClearLogs} style={{ padding: '6px 10px', fontSize: 11 }}><Trash2 size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />Clear</button>
            <div className="user-badge"><ShieldCheck size={18} /></div>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>TIME</th><th>USER</th><th>ACTION</th><th>DETAILS</th><th>LEVEL</th></tr></thead>
            <tbody>
              {logs.map(l => (
                <tr key={l.id}>
                  <td>{l.timestamp}</td>
                  <td><b>{l.actor}</b><small className="cell-sub">{l.role}</small></td>
                  <td><b>{l.action}</b></td>
                  <td>{l.details}</td>
                  <td><span className={`status ${l.severity === 'danger' ? 'inactive' : 'active'}`}>{l.severity.toUpperCase()}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {logs.length === 0 && <p className="empty">No audit logs yet.</p>}
        </div>
      </section>

      {open && (
        <div className="modal-backdrop">
          <div className="modal small-modal">
            <div className="modal-head"><div><h2>Add user</h2><p className="muted">Create a system user account record.</p></div><button className="close" onClick={() => setOpen(false)}><X /></button></div>
            <form onSubmit={add}>
              <div className="field"><label>Full name</label><input required value={name} onChange={e => setName(e.target.value)} /></div>
              <div className="field"><label>Email address</label><input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
              <div className="field"><label>Role</label><select value={role} onChange={e => setRole(e.target.value as User['role'])}><option>Administrator</option><option>HR Staff</option><option>Viewer</option></select></div>
              {error && <p className="error">{error}</p>}
              <div className="modal-actions"><button type="button" className="secondary" onClick={() => setOpen(false)}>Cancel</button><button className="primary">Add user</button></div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
