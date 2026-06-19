import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { verifyEmail, resendEmailOtp, forgotPassword } from '../../api/auth';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import { AlertTriangle, Mail } from 'lucide-react';

export default function VerifyOtpPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || '';
  const flow  = location.state?.flow  || 'verify'; // 'verify' | 'reset'

  const [otp, setOtp]         = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const refs      = useRef([]);
  const timerRef  = useRef(null);

  // Start countdown on mount; clean up on unmount
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, []);

  // Auto-focus first box on mount
  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  const resetCountdown = () => {
    clearInterval(timerRef.current);
    setCountdown(60);
    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleInput = (i, val) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[i] = val.slice(-1);
    setOtp(next);
    if (val && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) {
      refs.current[i - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    pasted.split('').forEach((char, idx) => { next[idx] = char; });
    setOtp(next);
    const lastFilled = Math.min(pasted.length - 1, 5);
    refs.current[lastFilled]?.focus();
  };

  const handleResend = async () => {
    setResending(true);
    try {
      if (flow === 'verify') {
        await resendEmailOtp({ email });
      } else {
        await forgotPassword({ email });
      }
      toast.success('New code sent!');
      setOtp(['', '', '', '', '', '']);
      refs.current[0]?.focus();
      resetCountdown();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to resend code');
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) { toast.error('Enter the full 6-digit code'); return; }

    if (flow === 'reset') {
      // Don't call API — just pass email + OTP to the reset page
      navigate('/reset-password', { state: { email, otp: code } });
      return;
    }

    setLoading(true);
    try {
      await verifyEmail({ email, otp: code });
      toast.success('Email verified! You can now login.');
      navigate('/login');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Invalid or expired code');
    } finally {
      setLoading(false);
    }
  };

  // Guard: no email in state
  if (!email) {
    return (
      <div className="auth-page">
        <div className="auth-card text-center">
          <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle size={32} className="text-yellow-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">No Email Found</h2>
          <p className="text-sm text-gray-500 mb-6">
            No email address found. Please go back and try again.
          </p>
          <Link to="/login" className="text-sm text-purple-600 hover:text-purple-800 font-medium">
            ← Back to Login
          </Link>
        </div>
      </div>
    );
  }

  const title    = flow === 'verify' ? 'Verify Your Email'  : 'Check Your Email';
  const subtitle = flow === 'verify' ? 'We sent a 6-digit code to your email' : 'We sent a password reset code to';
  const btnText  = flow === 'verify' ? 'Verify Email'       : 'Continue →';

  return (
    <div className="auth-page">
      <Link to="/" className="text-2xl font-bold text-purple-700 mb-8 block">MENTIX-Hub</Link>

      <div className="auth-card text-center">
        <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center mx-auto mb-4">
          <Mail size={32} className="text-purple-600" />
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-1">{title}</h1>
        <p className="text-sm text-gray-500 mb-1">{subtitle}</p>
        <p className="text-sm font-bold text-purple-700 mb-8">{email}</p>

        <form onSubmit={handleSubmit} className="flex flex-col items-center gap-6">
          {/* OTP boxes */}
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
                onPaste={handlePaste}
                className={`w-12 h-14 border-2 rounded-xl text-center text-xl font-bold
                  focus:outline-none transition-all
                  ${v ? 'border-purple-400 bg-purple-50' : 'border-gray-300'}
                  focus:border-purple-600`}
              />
            ))}
          </div>

          <Button type="submit" fullWidth loading={loading}>
            {btnText}
          </Button>
        </form>

        {/* Resend section */}
        <div className="mt-6 text-sm text-gray-500">
          {countdown > 0 ? (
            <span>Resend in <span className="font-semibold text-gray-700">{countdown}s</span></span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="text-purple-600 font-medium hover:text-purple-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {resending ? 'Sending…' : 'Resend OTP'}
            </button>
          )}
        </div>

        <Link to="/login" className="text-sm text-gray-400 hover:text-gray-600 mt-4 block">
          ← Back to Login
        </Link>
      </div>
    </div>
  );
}
