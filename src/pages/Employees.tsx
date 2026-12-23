import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react';
import type { Employee } from '../lib/data';
import { getEmployees, saveEmployees, addAuditLog } from '../lib/data';
import { useAuth } from '../context/AuthContext';

const blank = (): Employee => ({ id: '', name: '', email: '', department: '', position: '', status: 'Active', dateHired: new Date().toISOString().slice(0, 10) });

export default function Employees() {
  const { user } = useAuth();
  const canManage = user?.role === 'Administrator' || user?.role === 'HR Staff';
  const canDelete = user?.role === 'Administrator';
  const [rows, setRows] = useState(getEmployees);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Employee | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Employee>(blank());
  const [error, setError] = useState('');

  const filtered = useMemo(() => rows.filter(e => [e.id, e.name, e.email, e.department, e.position].join(' ').toLowerCase().includes(query.toLowerCase())), [rows, query]);

  function persist(next: Employee[]) { setRows(next); saveEmployees(next); }
  function open(e?: Employee) { setError(''); setForm(e ? { ...e } : blank()); setEditing(e ?? null); setShowModal(true); }

  function submit(ev: FormEvent) {
    ev.preventDefault();
    if (rows.some(e => e.email.toLowerCase() === form.email.toLowerCase() && e.id !== form.id)) {
      setError('An employee with this email already exists.');
      return;
    }
    if (editing) {
      persist(rows.map(e => (e.id === form.id ? form : e)));
      addAuditLog(user?.name || 'User', user?.role || 'Unknown', 'EDIT_EMPLOYEE', `Updated ${form.name} (${form.id})`, 'info');
    } else {
      const newId = `EMP-${String(Date.now()).slice(-6)}`;
      persist([...rows, { ...form, id: newId }]);
      addAuditLog(user?.name || 'User', user?.role || 'Unknown', 'ADD_EMPLOYEE', `Added ${form.name} (${newId})`, 'info');
    }
    setShowModal(false);
    setEditing(null);
  }

  function remove(id: string) {
    const target = rows.find(e => e.id === id);
    if (window.confirm('Delete this employee record?')) {
      persist(rows.filter(e => e.id !== id));
      addAuditLog(user?.name || 'User', user?.role || 'Unknown', 'DELETE_EMPLOYEE', `Deleted ${target?.name || ''} (${id})`, 'danger');
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">PEOPLE DIRECTORY</p>
          <h1>Employees</h1>
          <p className="muted">Manage employee information and employment status.</p>
          <p className="muted">Your access level: {user?.role}. {canDelete ? 'You can add, edit, and delete records.' : canManage ? 'You can add and edit records.' : 'Read-only access: changes are disabled.'}</p>
        </div>
        {canManage && <button className="primary" onClick={() => open()}><Plus size={17} /> Add employee</button>}
      </div>
      <section className="panel">
        <div className="toolbar">
          <div className="search-box"><Search size={17} /><input placeholder="Search employees..." value={query} onChange={e => setQuery(e.target.value)} /></div>
          <span className="record-count">{filtered.length} records</span>
        </div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>EMPLOYEE</th><th>DEPARTMENT</th><th>POSITION</th><th>DATE HIRED</th><th>STATUS</th>{canManage && <th>ACTIONS</th>}</tr></thead>
            <tbody>
              {filtered.map(e => (
                <tr key={e.id}>
                  <td><b>{e.name}</b><small className="cell-sub">{e.id} · {e.email}</small></td>
                  <td>{e.department}</td>
                  <td>{e.position}</td>
                  <td>{e.dateHired}</td>
                  <td><span className={`status ${e.status.toLowerCase()}`}>{e.status}</span></td>
                  {canManage && (
                    <td>
                      <div className="actions">
                        <button title="Edit employee" onClick={() => open(e)}><Pencil size={16} /></button>
                        {canDelete && <button title="Delete employee" className="danger-icon" onClick={() => remove(e.id)}><Trash2 size={16} /></button>}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="empty">No matching employees found.</p>}
        </div>
      </section>
      {canManage && showModal && (
        <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal">
            <div className="modal-head"><div><h2>{editing ? 'Edit employee' : 'Add employee'}</h2><p className="muted">Enter the employee details below.</p></div><button className="close" onClick={() => setShowModal(false)}><X /></button></div>
            <form onSubmit={submit}>
              <div className="form-grid">
                <div className="field"><label>Full name</label><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                <div className="field"><label>Email address</label><input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
                <div className="field"><label>Department</label><input required value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} /></div>
                <div className="field"><label>Position</label><input required value={form.position} onChange={e => setForm({ ...form, position: e.target.value })} /></div>
                <div className="field"><label>Date hired</label><input type="date" required value={form.dateHired} onChange={e => setForm({ ...form, dateHired: e.target.value })} /></div>
                <div className="field"><label>Status</label><select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as Employee['status'] })}><option>Active</option><option>Inactive</option></select></div>
              </div>
              {error && <p className="error">{error}</p>}
              <div className="modal-actions"><button type="button" className="secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="primary" type="submit">{editing ? 'Save changes' : 'Add employee'}</button></div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
