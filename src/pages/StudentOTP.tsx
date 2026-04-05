import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const StudentOTP = () => {
  const navigate = useNavigate();
  const [otp, setOtp] = useState('');

  const handleVerify = async () => {
    const phone = sessionStorage.getItem('otpPhone');
    if (!phone) {
      toast.error('No phone number available. Please login again.');
      navigate('/student-login');
      return;
    }

    if (!otp) {
      toast.error('Enter the verification code to proceed.');
      return;
    }

    try {
      const response = await fetch('http://localhost:3001/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp }),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        toast.success('OTP verified successfully. Welcome!');
        sessionStorage.removeItem('otpPhone');
        navigate('/student-dashboard');
      } else {
        toast.error(`OTP verification failed: ${data.message || 'invalid code'}`);
      }
    } catch (error) {
      toast.error(`OTP verification error: ${error instanceof Error ? error.message : 'unknown'}`);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-5 py-10">
      <div className="w-full max-w-md bg-card border border-border rounded-xl p-8 shadow-lg">
        <h2 className="text-2xl font-bold mb-2">OTP Verification</h2>
        <p className="text-text2 mb-6">A one-time passcode was sent to your email address. Enter it below to continue.</p>

        <div className="mb-4">
          <label className="block text-sm font-medium text-text2 mb-1">Verification Code</label>
          <input
            className="w-full px-4 py-3 rounded-lg bg-surface2 border border-border text-foreground text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition"
            type="text"
            placeholder="1234"
            maxLength={6}
            value={otp}
            onChange={e => setOtp(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleVerify(); }}
          />
        </div>

        <button
          onClick={handleVerify}
          className="w-full py-3.5 rounded-lg gradient-bg-primary text-primary-foreground font-semibold text-sm transition hover:opacity-90"
        >
          Verify OTP
        </button>

        <button
          onClick={() => navigate('/student-login')}
          className="mt-4 text-sm text-text3 hover:text-primary transition"
        >
          ← Back to Login
        </button>
      </div>
    </div>
  );
};

export default StudentOTP;
