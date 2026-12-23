export type Employee = { id: string; name: string; email: string; department: string; position: string; status: 'Active' | 'Inactive'; dateHired: string };
export type User = { id: string; name: string; email: string; role: 'Administrator' | 'HR Staff' | 'Viewer'; status: 'Active' | 'Inactive' };
export type AuditLog = { id: string; timestamp: string; actor: string; role: string; action: string; details: string; severity: 'info' | 'warning' | 'danger' };

const employeesKey = 'ems_employees_v1';
const usersKey = 'ems_users_v1';
const logsKey = 'ems_audit_logs_v1';

const initialEmployees: Employee[] = [
  { id: 'EMP-001', name: 'Maria Santos', email: 'maria.santos@example.com', department: 'Human Resources', position: 'HR Officer', status: 'Active', dateHired: '2023-02-14' },
  { id: 'EMP-002', name: 'Juan Dela Cruz', email: 'juan.delacruz@example.com', department: 'Finance', position: 'Accountant', status: 'Active', dateHired: '2022-08-01' },
  { id: 'EMP-003', name: 'Ana Reyes', email: 'ana.reyes@example.com', department: 'Information Technology', position: 'IT Support', status: 'Active', dateHired: '2024-01-10' },
  { id: 'EMP-004', name: 'Pedro Garcia', email: 'pedro.garcia@example.com', department: 'Operations', position: 'Operations Assistant', status: 'Inactive', dateHired: '2021-06-21' },
];

const initialUsers: User[] = [
  { id: 'USR-001', name: 'System Administrator', email: 'admin@ems.local', role: 'Administrator', status: 'Active' },
  { id: 'USR-002', name: 'HR Staff', email: 'hr@ems.local', role: 'HR Staff', status: 'Active' },
];

const initialLogs: AuditLog[] = [
  { id: 'LOG-1001', timestamp: new Date().toLocaleString(), actor: 'System Administrator', role: 'Administrator', action: 'SECURITY_INIT', details: '2FA, RBAC, and 15-min Session Timeout active.', severity: 'info' },
];

function load<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function getEmployees(): Employee[] { return load(employeesKey, initialEmployees); }
export function saveEmployees(value: Employee[]) { localStorage.setItem(employeesKey, JSON.stringify(value)); }

export function getUsers(): User[] { return load(usersKey, initialUsers); }
export function saveUsers(value: User[]) { localStorage.setItem(usersKey, JSON.stringify(value)); }

export function getAuditLogs(): AuditLog[] { return load(logsKey, initialLogs); }
export function addAuditLog(actor: string, role: string, action: string, details: string, severity: AuditLog['severity'] = 'info') {
  const current = getAuditLogs();
  const next: AuditLog[] = [
    { id: `LOG-${String(Date.now()).slice(-6)}`, timestamp: new Date().toLocaleString(), actor, role, action, details, severity },
    ...current,
  ].slice(0, 50);
  localStorage.setItem(logsKey, JSON.stringify(next));
}
export function clearAuditLogs() { localStorage.setItem(logsKey, JSON.stringify([])); }
