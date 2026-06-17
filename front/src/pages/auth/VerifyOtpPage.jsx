import { useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { verifyEmail } from '../../api/auth';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';

export default function VerifyOtpPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || '';

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const refs = useRef([]);

  const handleInput = (i, val) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[i] = val.slice(-1);
    setOtp(next);
    if (val && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) refs.current[i - 1]?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) { toast.error('Enter the 6-digit OTP'); return; }

    setLoading(true);
    try {
      await verifyEmail({ email, otp: code });
      toast.success('Email verified! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="text-2xl font-bold text-purple-700 mb-8 block">MENTIX-Hub</Link>

      <div className="auth-card text-center">
        <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center mx-auto mb-4 text-2xl">
          ✉️
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Verify Your Email</h1>
        <p className="text-sm text-gray-500 mb-2">
          We sent a 6-digit code to
        </p>
        {email && <p className="text-sm font-semibold text-purple-700 mb-8">{email}</p>}

        <form onSubmit={handleSubmit} className="flex flex-col items-center gap-6">
          <div className="flex gap-3">
            {otp.map((v, i) => (
              <input
                key={i}
                ref={(el) => (refs.current[i] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={v}
                onChange={(e) => handleInput(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className="w-12 h-14 border-2 border-gray-300 rounded-xl text-center text-xl font-bold
                  focus:outline-none focus:border-purple-600 transition-colors"
              />
            ))}
          </div>

          <Button type="submit" fullWidth loading={loading}>
            Verify Email
          </Button>
        </form>

        <p className="text-sm text-gray-500 mt-6">
          Didn't receive it?{' '}
          <button className="text-purple-600 font-medium hover:text-purple-800">Resend OTP</button>
        </p>
        <Link to="/login" className="text-sm text-gray-400 hover:text-gray-600 mt-2 block">
          ← Back to Login
        </Link>
      </div>
    </div>
  );
}
