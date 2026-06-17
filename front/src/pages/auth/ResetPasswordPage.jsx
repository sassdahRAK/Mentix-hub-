import { useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../../api/auth';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const REQUIREMENTS = [
  { label: 'Minimum 12 characters', test: (p) => p.length >= 12 },
  { label: 'At least one special character', test: (p) => /[@$!%*?&]/.test(p) },
  { label: 'Professional identifier check', test: (p) => /[A-Z]/.test(p) && /\d/.test(p) },
];

export default function ResetPasswordPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const email = location.state?.email || searchParams.get('email') || '';
  const otp = searchParams.get('otp') || location.state?.otp || '';

  const [form, setForm] = useState({ otp: otp, new_password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.otp) errs.otp = 'OTP is required';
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
      await resetPassword({ email, otp: form.otp, new_password: form.new_password });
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
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Reset Password</h1>
        <p className="text-sm text-gray-500 mb-8">Choose a secure password for your researcher account.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {!otp && (
            <Input
              label="OTP Code"
              name="otp"
              placeholder="Enter the 6-digit OTP"
              value={form.otp}
              onChange={handleChange}
              error={errors.otp}
            />
          )}

          <Input
            label="New Password"
            name="new_password"
            type="password"
            placeholder="••••••••"
            value={form.new_password}
            onChange={handleChange}
            error={errors.new_password}
            icon={<span>🔒</span>}
          />

          <Input
            label="Confirm New Password"
            name="confirm"
            type="password"
            placeholder="••••••••"
            value={form.confirm}
            onChange={handleChange}
            error={errors.confirm}
            icon={<span>🛡️</span>}
          />

          {/* Requirements */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-gray-500">ℹ️</span>
              <span className="text-sm font-semibold text-gray-700">Requirement Guide</span>
            </div>
            <ul className="flex flex-col gap-1.5">
              {REQUIREMENTS.map((r) => {
                const ok = r.test(form.new_password);
                return (
                  <li key={r.label} className="flex items-center gap-2 text-sm">
                    <span className={`w-1.5 h-1.5 rounded-full ${ok ? 'bg-green-500' : 'bg-gray-300'}`} />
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

        <Link to="/login" className="text-sm text-purple-600 hover:text-purple-800 font-medium mt-6 block text-center">
          ← Return to Login
        </Link>
      </div>

      <p className="text-xs text-gray-400 mt-6">© 2024 MENTIX-Hub Academic Portal. All sessions are encrypted.</p>
    </div>
  );
}
