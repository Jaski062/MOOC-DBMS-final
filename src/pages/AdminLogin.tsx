import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/stores/useStore';
import { toast } from 'sonner';

const AdminLogin = () => {
  const navigate = useNavigate();
  const loginAdmin = useStore(s => s.loginAdmin);
  const [adminId, setAdminId] = useState('');
  const [pw, setPw] = useState('');

  const handleLogin = () => {
    if (loginAdmin(adminId, pw)) {
      toast.success('Welcome, Admin!');
      navigate('/admin-dashboard');
    } else {
      toast.error('Invalid admin credentials. Use ADMIN-001 / admin123');
    }
  };

  return (
    <div className="flex min-h-screen">
      <div className="flex-1 hidden md:flex flex-col items-center justify-center p-10"
        style={{ background: `radial-gradient(ellipse at 30% 50%, rgba(99,102,241,0.1) 0%, transparent 60%), hsl(var(--background))` }}>
        <div className="flex items-center gap-3 mb-10">
          <div className="w-11 h-11 rounded-xl gradient-bg-admin flex items-center justify-center text-xl font-extrabold text-primary-foreground font-display">M</div>
          <span className="text-xl font-bold">MOOC <span className="text-indigo-400">DBMS</span></span>
        </div>
        <div className="text-center max-w-[380px]">
          <h2 className="font-display text-4xl font-extrabold leading-tight mb-4">Admin Control Center</h2>
          <p className="text-[15px] text-text2 leading-relaxed">Full control over courses, student records, faculty management, and system-wide configurations.</p>
        </div>
      </div>
      <div className="w-full md:w-[440px] flex-shrink-0 flex flex-col items-center justify-center px-10 py-12 relative" style={{ background: '#0f1623' }}>
        <button
          onClick={() => navigate('/')}
          className="absolute top-4 left-4 text-xs font-semibold text-text2 hover:text-indigo-400 transition"
        >
          ← Back to Home
        </button>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-400 text-xs font-semibold mb-6">🛡️ Admin Login</div>
        <h2 className="font-display text-[28px] font-bold mb-1.5">Admin Access</h2>
        <p className="text-sm text-text2 mb-8">Restricted to authorized personnel only</p>
        <div className="w-full space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-text2 mb-1.5">Admin ID</label>
            <input className="w-full px-4 py-3 rounded-lg bg-surface2 border border-border text-foreground text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 placeholder:text-text3 transition"
              value={adminId} onChange={e => setAdminId(e.target.value)} placeholder="" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-text2 mb-1.5">Password</label>
            <input className="w-full px-4 py-3 rounded-lg bg-surface2 border border-border text-foreground text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 placeholder:text-text3 transition"
              type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="" />
          </div>
          <button onClick={handleLogin} className="w-full py-3.5 rounded-lg gradient-bg-admin text-primary-foreground font-semibold text-[15px] transition hover:opacity-90 mt-2">
            Access Dashboard →
          </button>
        </div>
        <button onClick={() => navigate('/')} className="text-[13px] text-text3 hover:text-indigo-400 transition mt-5">← Back to Home</button>
      </div>
    </div>
  );
};

export default AdminLogin;
