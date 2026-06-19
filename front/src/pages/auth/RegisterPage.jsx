import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../../api/auth';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { User, Mail, Lock, ShieldCheck, Eye, EyeOff, Check } from 'lucide-react';

const PASSWORD_RULES = [
  { id: 'length',  label: '8 characters',  test: (p) => p.length >= 8 },
  { id: 'number',  label: 'One number',     test: (p) => /\d/.test(p) },
  { id: 'upper',   label: 'Upper/Lower',    test: (p) => /[A-Z]/.test(p) && /[a-z]/.test(p) },
  { id: 'symbol',  label: 'Symbol',         test: (p) => /[@$!%*?&]/.test(p) },
];

export default function RegisterPage() {
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '', role: 'student' });
  const [showPass, setShowPass] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.username.trim()) errs.username = 'Username is required';
    else if (form.username.length < 3) errs.username = 'At least 3 characters';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 8) errs.password = 'At least 8 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (!agreed) errs.agreed = 'You must agree to the terms';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await register({
        username: form.username,
        email: form.email,
        password: form.password,
        role: form.role,
      });
      toast.success('Account created! Please verify your email.');
      navigate('/verify-otp', { state: { email: form.email } });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="text-2xl font-bold text-purple-700 mb-8 block">
        MENTIX-Hub
      </Link>

      <div className="auth-card">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Create Account</h1>
        <p className="text-sm text-gray-500 mb-8">Join the student and mentor community.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Input
            label="Username"
            name="username"
            placeholder="e.g. academic_pioneer"
            value={form.username}
            onChange={handleChange}
            error={errors.username}
            icon={<User size={16} className="text-gray-400" />}
          />

          <Input
            label="Email Address"
            name="email"
            type="email"
            placeholder="you@university.edu"
            value={form.email}
            onChange={handleChange}
            error={errors.email}
            icon={<Mail size={16} className="text-gray-400" />}
          />

          {/* Password */}
          <div className="flex flex-col gap-1">
            <div className="relative">
              <Input
                label="Password"
                name="password"
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                error={errors.password}
                icon={<Lock size={16} className="text-gray-400" />}
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {/* Password strength */}
            <div className="grid grid-cols-2 gap-1 mt-1">
              {PASSWORD_RULES.map((r) => {
                const ok = r.test(form.password);
                return (
                  <div key={r.id} className="flex items-center gap-1.5">
                    <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${ok ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                      {ok ? <Check size={10} /> : <span className="text-xs leading-none">·</span>}
                    </span>
                    <span className={`text-xs ${ok ? 'text-green-600' : 'text-gray-400'}`}>{r.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <Input
            label="Confirm Password"
            name="confirmPassword"
            type={showPass ? 'text' : 'password'}
            placeholder="••••••••"
            value={form.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            icon={<ShieldCheck size={16} className="text-gray-400" />}
          />

          {/* Agree */}
          <div>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => { setAgreed(e.target.checked); setErrors((p) => ({ ...p, agreed: '' })); }}
                className="mt-0.5 rounded border-gray-300"
              />
              <span className="text-sm text-gray-600">
                I agree to the{' '}
                <span className="text-purple-600 font-medium">Terms and Conditions</span>
                {' '}and{' '}
                <span className="text-purple-600 font-medium">Privacy Policy</span>.
              </span>
            </label>
            {errors.agreed && <p className="text-xs text-red-500 mt-1">{errors.agreed}</p>}
          </div>

          <Button type="submit" fullWidth loading={loading}>
            Create Account →
          </Button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-purple-600 font-semibold hover:text-purple-800">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
