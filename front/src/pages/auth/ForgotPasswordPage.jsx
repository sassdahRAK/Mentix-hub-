import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { forgotPassword } from '../../api/auth';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { RefreshCw, Mail } from 'lucide-react';

export default function ForgotPasswordPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) { setError('Email is required'); return; }
    if (!/\S+@\S+\.\S+/.test(email)) { setError('Invalid email address'); return; }

    setLoading(true);
    try {
      await forgotPassword({ email });
      toast.success('Reset code sent! Check your email.');
      navigate('/verify-otp', { state: { email, flow: 'reset' } });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to send reset code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="text-2xl font-bold text-purple-700 mb-8 block">MENTIX-Hub</Link>

      <div className="auth-card text-center">
        <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center mx-auto mb-4">
          <RefreshCw size={32} className="text-purple-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Forgot Password?</h1>
        <p className="text-sm text-gray-500 mb-8">
          Enter your email address and we'll send you a 6-digit reset code.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
          <Input
            label="Email Address"
            type="email"
            placeholder="name@university.edu"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            error={error}
            icon={<Mail size={16} className="text-gray-400" />}
          />

          <Button type="submit" fullWidth loading={loading}>
            Send Reset Code →
          </Button>
        </form>

        <Link to="/login" className="text-sm text-purple-600 hover:text-purple-800 font-medium mt-6 block">
          ← Back to Login
        </Link>

        <p className="text-xs text-gray-400 mt-8 italic">
          "Innovation thrives on collaboration and persistence."
        </p>
      </div>
    </div>
  );
}
