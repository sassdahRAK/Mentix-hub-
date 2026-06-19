import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { resetPassword } from '../../api/auth';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { AlertTriangle, Lock, CheckCircle2, ShieldCheck, Eye, EyeOff, Info } from 'lucide-react';

const REQUIREMENTS = [
  { label: 'Minimum 12 characters',         test: (p) => p.length >= 12 },
  { label: 'At least one special character', test: (p) => /[@$!%*?&]/.test(p) },
  { label: 'Upper & lowercase letters',      test: (p) => /[A-Z]/.test(p) && /[a-z]/.test(p) },
  { label: 'At least one number',            test: (p) => /\d/.test(p) },
];

export default function ResetPasswordPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || '';
  const otp   = location.state?.otp   || '';

  const [form, setForm]         = useState({ new_password: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [errors, setErrors]     = useState({});

  // Guard: if no OTP or email in state, show session-expired screen
  if (!email || !otp) {
    return (
      <div className="auth-page">
        <div className="auth-card text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle size={32} className="text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Session Expired</h2>
          <p className="text-sm text-gray-500 mb-6">
            Your reset session is missing or expired. Please start the process again.
          </p>
          <Link to="/forgot-password">
            <Button fullWidth>Start Over</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.new_password) errs.new_password = 'Password is required';
    else if (form.new_password.length < 8) errs.new_password = 'At least 8 characters';
    if (form.new_password !== form.confirm) errs.confirm = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await resetPassword({ email, otp, new_password: form.new_password });
      toast.success('Password reset successfully!');
      navigate('/login');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Reset failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="text-center mb-6">
        <Link to="/" className="text-2xl font-bold text-purple-700">MENTIX-Hub</Link>
        <p className="text-sm text-gray-400 mt-1">Secure Academic &amp; Innovation Portal</p>
      </div>

      <div className="auth-card" style={{ maxWidth: 500 }}>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
            <Lock size={28} className="text-purple-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Reset Password</h1>
            <p className="text-xs text-gray-500">Choose a secure password for your researcher account.</p>
          </div>
        </div>

        {/* Email + OTP confirmation chip */}
        <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 flex items-center gap-3 mb-6">
          <CheckCircle2 size={18} className="text-green-600" />
          <div>
            <p className="text-xs font-semibold text-green-700">Code verified for</p>
            <p className="text-sm text-green-800 font-medium">{email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* New password */}
          <div className="relative">
            <Input
              label="New Password"
              name="new_password"
              type={showPass ? 'text' : 'password'}
              placeholder="••••••••"
              value={form.new_password}
              onChange={handleChange}
              error={errors.new_password}
              icon={<Lock size={16} className="text-gray-400" />}
            />
            <button
              type="button"
              onClick={() => setShowPass((p) => !p)}
              className="absolute right-3 top-9 text-gray-400 hover:text-gray-600 text-sm"
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <Input
            label="Confirm New Password"
            name="confirm"
            type={showPass ? 'text' : 'password'}
            placeholder="••••••••"
            value={form.confirm}
            onChange={handleChange}
            error={errors.confirm}
            icon={<ShieldCheck size={16} className="text-gray-400" />}
          />

          {/* Requirements */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Info size={16} className="text-gray-400" />
              <span className="text-sm font-semibold text-gray-700">Requirement Guide</span>
            </div>
            <ul className="flex flex-col gap-1.5">
              {REQUIREMENTS.map((r) => {
                const ok = r.test(form.new_password);
                return (
                  <li key={r.label} className="flex items-center gap-2 text-sm">
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${ok ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <span className={ok ? 'text-green-600' : 'text-gray-500'}>{r.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <Button type="submit" fullWidth loading={loading}>
            Reset Password →
          </Button>
        </form>

        <Link to="/forgot-password" className="text-sm text-purple-600 hover:text-purple-800 font-medium mt-6 block text-center">
          ← Start Over
        </Link>
      </div>

      <p className="text-xs text-gray-400 mt-6">© 2024 MENTIX-Hub Academic Portal. All sessions are encrypted.</p>
    </div>
  );
}
