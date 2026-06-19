import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { Eye, EyeOff, KeyRound, Lock } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.email.trim()) errs.email = 'Email is required';
    if (!form.password) errs.password = 'Password is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err?.response?.data?.message || 'Invalid email or password';
      toast.error(msg);
      if (msg.toLowerCase().includes('verify')) {
        navigate('/verify-otp', { state: { email: form.email } });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Logo */}
      <Link to="/" className="text-2xl font-bold text-purple-700 mb-8 block">
        MENTIX-Hub
      </Link>

      {/* Card */}
      <div className="auth-card">
        <h1 className="text-3xl font-bold text-gray-900 mb-3">Welcome Back</h1>
        <p className="text-sm text-gray-500 mb-8">
          Sign in to continue exploring projects and mentorship opportunities.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Email */}
          <Input
            label="Email or Username"
            name="email"
            type="text"
            placeholder="Enter your email or username"
            value={form.email}
            onChange={handleChange}
            error={errors.email}
            autoComplete="email"
          />

          {/* Password — with eye icon inside */}
          <div className="flex flex-col gap-1 w-full">
            <label className="text-sm font-medium text-gray-700">Password</label>
            <div className="relative">
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                className={`w-full border rounded-xl px-4 py-3 text-sm text-gray-800 placeholder-gray-400
                  focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent pr-11
                  ${errors.password ? 'border-red-400 focus:ring-red-400' : 'border-gray-300'}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-500 mt-0.5">{errors.password}</p>}
          </div>

          {/* Remember Me + Forgot Password */}
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
              <input type="checkbox" className="w-4 h-4 rounded border-gray-300 accent-purple-600" />
              Remember Me
            </label>
            <Link to="/forgot-password" className="text-sm text-purple-600 hover:text-purple-800 font-semibold">
              Forgot Password?
            </Link>
          </div>

          <Button type="submit" fullWidth loading={loading}>
            Login
          </Button>
        </form>
      </div>

      {/* "Don't have an account" — OUTSIDE the card */}
      <p className="text-center text-sm text-gray-500 mt-6">
        Don't have an account?{' '}
        <Link to="/register" className="text-purple-600 font-semibold hover:text-purple-800">
          Sign Up
        </Link>
      </p>

      {/* ── DEV ONLY: OTP preview shortcuts — also outside card ── */}
      {import.meta.env.DEV && (
        <div className="mt-4 pt-4 border-t border-dashed border-gray-300 w-full max-w-[500px]">
          <p className="text-xs text-gray-400 text-center mb-2 uppercase tracking-wider font-semibold">
            Dev Preview
          </p>
          <div className="flex flex-col gap-1.5">
            <Link
              to="/verify-otp"
              state={{ email: 'test@mentixhub.com', flow: 'verify' }}
              className="text-xs text-center text-purple-500 hover:text-purple-700 py-1 rounded-lg hover:bg-purple-100 transition-colors"
            >
              <KeyRound size={12} className="inline mr-1" /> OTP — Email Verification
            </Link>
            <Link
              to="/verify-otp"
              state={{ email: 'test@mentixhub.com', flow: 'reset' }}
              className="text-xs text-center text-purple-500 hover:text-purple-700 py-1 rounded-lg hover:bg-purple-100 transition-colors"
            >
              <KeyRound size={12} className="inline mr-1" /> OTP — Password Reset
            </Link>
            <Link
              to="/reset-password"
              state={{ email: 'test@mentixhub.com', otp: '123456' }}
              className="text-xs text-center text-purple-500 hover:text-purple-700 py-1 rounded-lg hover:bg-purple-100 transition-colors"
            >
              <Lock size={12} className="inline mr-1" /> Reset Password Page
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
