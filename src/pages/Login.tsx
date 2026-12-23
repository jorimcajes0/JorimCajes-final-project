import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Building2, LockKeyhole, Mail, ShieldCheck, KeyRound, ArrowLeft } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('admin@ems.local');
  const [password, setPassword] = useState('admin123');
  const [otp, setOtp] = useState('');
  const [step2FA, setStep2FA] = useState(false);
  const [hintCode, setHintCode] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!step2FA) {
      const result = login(email, password);
      if (result.ok && result.requires2FA) {
        setHintCode(result.hintCode || '');
        setOtp(result.hintCode || '');
        setStep2FA(true);
      } else if (!result.ok) {
        setError(result.message);
      }
    } else {
      const result = login(email, password, otp);
      if (result.ok) navigate('/dashboard');
      else setError(result.message);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo"><Building2 size={26} /></div>
        <p className="eyebrow">{step2FA ? 'TWO-FACTOR AUTHENTICATION' : 'SECURE EMPLOYEE PORTAL'}</p>
        <h1>{step2FA ? 'Enter 2FA security code' : 'Sign in to your account'}</h1>
        <p className="muted">{step2FA ? `Verify your identity for ${email}` : 'Access is controlled by your assigned system role.'}</p>
        <form onSubmit={submit}>
          {!step2FA ? (
            <>
              <label>Email address</label>
              <div className="input-wrap"><Mail size={17} /><input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="username" /></div>
              <label>Password</label>
              <div className="input-wrap"><LockKeyhole size={17} /><input type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" /></div>
            </>
          ) : (
            <>
              <label>6-Digit OTP Code</label>
              <div className="input-wrap"><KeyRound size={17} /><input type="text" maxLength={6} value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} required /></div>
            </>
          )}
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary full" type="submit">{step2FA ? 'Verify & Sign In' : 'Continue to 2FA'}</button>
          {step2FA && (
            <button type="button" className="secondary full" style={{ marginTop: 6 }} onClick={() => { setStep2FA(false); setError(''); }}>
              <ArrowLeft size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} /> Back
            </button>
          )}
        </form>
        <div className="demo-box">
          <b><ShieldCheck size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />Demo accounts & 2FA codes</b>
          <span><b>Administrator:</b> admin@ems.local / admin123 (OTP: 123456)</span>
          <span><b>HR Staff:</b> hr@ems.local / hr12345 (OTP: 654321)</span>
          <span><b>Viewer:</b> viewer@ems.local / view12345 (OTP: 111222)</span>
          {step2FA && hintCode && <span style={{ color: '#2457c4' }}>Active Demo OTP: <b>{hintCode}</b></span>}
        </div>
        <p className="login-foot">Security controls: 2FA · RBAC · 5-attempt lockout · 15-min idle timeout</p>
      </div>
    </div>
  );
}
