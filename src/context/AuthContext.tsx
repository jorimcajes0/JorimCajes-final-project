import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { addAuditLog } from '../lib/data';

export type UserRole = 'Administrator' | 'HR Staff' | 'Viewer';
export type SessionUser = { name: string; email: string; role: UserRole; lastLogin: string };
type LoginResult = { ok: true; requires2FA?: boolean; hintCode?: string } | { ok: false; message: string };

type AuthValue = {
  loggedIn: boolean;
  user: SessionUser | null;
  secondsRemaining: number;
  login: (email: string, password: string, otpCode?: string) => LoginResult;
  logout: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);
const SESSION_KEY = 'ems_session_user_v2';
const LOCK_KEY = 'ems_login_lock_v1';
const ATTEMPT_KEY = 'ems_login_attempts_v1';
const MAX_ATTEMPTS = 5;
const LOCK_MS = 60_000;
const IDLE_SECONDS = 15 * 60;

const demoAccounts: Array<{ email: string; password: string; name: string; role: UserRole; otp: string }> = [
  { email: 'admin@ems.local', password: 'admin123', name: 'System Administrator', role: 'Administrator', otp: '123456' },
  { email: 'hr@ems.local', password: 'hr12345', name: 'HR Staff', role: 'HR Staff', otp: '654321' },
  { email: 'viewer@ems.local', password: 'view12345', name: 'Read-only Viewer', role: 'Viewer', otp: '111222' },
];

function readSession(): SessionUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(readSession);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(IDLE_SECONDS);
  const loggedIn = Boolean(user);

  const logout = useCallback(() => {
    const current = readSession();
    if (current) addAuditLog(current.name, current.role, 'LOGOUT', 'Session ended', 'info');
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const login = useCallback((email: string, password: string, otpCode?: string): LoginResult => {
    const lockUntil = Number(localStorage.getItem(LOCK_KEY) || 0);
    if (lockUntil > Date.now()) {
      const seconds = Math.ceil((lockUntil - Date.now()) / 1000);
      return { ok: false, message: `Too many failed attempts. Try again in ${seconds} seconds.` };
    }
    if (lockUntil && lockUntil <= Date.now()) {
      localStorage.removeItem(LOCK_KEY);
      localStorage.removeItem(ATTEMPT_KEY);
    }

    const account = demoAccounts.find(a => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password);
    if (!account) {
      const attempts = Number(localStorage.getItem(ATTEMPT_KEY) || 0) + 1;
      localStorage.setItem(ATTEMPT_KEY, String(attempts));
      addAuditLog(email || 'Unknown', 'Guest', 'FAILED_LOGIN', `Failed login attempt ${attempts}/${MAX_ATTEMPTS}`, 'warning');
      if (attempts >= MAX_ATTEMPTS) {
        localStorage.setItem(LOCK_KEY, String(Date.now() + LOCK_MS));
        localStorage.removeItem(ATTEMPT_KEY);
        addAuditLog(email || 'Unknown', 'Guest', 'ACCOUNT_LOCKED', 'Locked for 60s after 5 failed attempts', 'danger');
        return { ok: false, message: 'Account temporarily locked for 60 seconds after 5 failed login attempts.' };
      }
      return { ok: false, message: `Incorrect email or password. ${MAX_ATTEMPTS - attempts} attempt(s) remaining.` };
    }

    if (otpCode === undefined) {
      return { ok: true, requires2FA: true, hintCode: account.otp };
    }

    if (otpCode.trim() !== account.otp) {
      addAuditLog(account.name, account.role, '2FA_FAILED', 'Invalid 6-digit OTP code entered', 'warning');
      return { ok: false, message: 'Invalid 2FA verification code.' };
    }

    const nextUser: SessionUser = {
      name: account.name,
      email: account.email,
      role: account.role,
      lastLogin: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    localStorage.removeItem(ATTEMPT_KEY);
    localStorage.removeItem(LOCK_KEY);
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
    setSecondsRemaining(IDLE_SECONDS);
    addAuditLog(account.name, account.role, 'LOGIN_SUCCESS', 'Signed in with Password + 2FA OTP', 'info');
    return { ok: true };
  }, []);

  useEffect(() => {
    if (!loggedIn) return;
    const resetTimer = () => setSecondsRemaining(IDLE_SECONDS);
    const events: Array<keyof WindowEventMap> = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach(event => window.addEventListener(event, resetTimer, { passive: true }));

    const interval = window.setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          window.clearInterval(interval);
          logout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(interval);
      events.forEach(event => window.removeEventListener(event, resetTimer));
    };
  }, [loggedIn, logout]);

  return <AuthContext.Provider value={{ loggedIn, user, secondsRemaining, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
