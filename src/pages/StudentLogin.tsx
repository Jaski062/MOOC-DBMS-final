import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/stores/useStore';
import { toast } from 'sonner';
import { api } from '@/services/api';
import { Loader2 } from 'lucide-react';

const StudentLogin = () => {
  const navigate = useNavigate();
  const loginStudent = useStore(s => s.loginStudent);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      toast.error('Please fill in email and password to sign in');
      return;
    }

    setIsLoading(true);
    try {
      const data = await api.auth.login({ email, password });

      if (data.success) {
        // Map backend user back to Zustand schema for existing components
        const mockStudent = {
          id: data.user.id.toString(),
          email: data.user.email,
          fname: data.user.name?.split(' ')[0] || 'Student',
          lname: data.user.name?.split(' ').slice(1).join(' ') || '',
          phone: data.user.phone,
          password: data.user.password,
          // Placeholder fields to satisfy existing mock interfaces
          age: 20, gender: 'Not specified', dob: '', nationality: '', qual: '', major: '', emerg: '', address: '', city: '', state: '', status: 'Active' as const
        };

        useStore.setState({ currentUser: mockStudent, isAdmin: false });
        // Make sure this student is in the global mock list so getStudentById works
        const storeState = useStore.getState();
        if (!storeState.students.find(s => s.email === data.user.email)) {
          useStore.setState({ students: [...storeState.students, mockStudent] });
        }

        toast.success(`Welcome back, ${mockStudent.fname}! 👋`);
        navigate('/student-dashboard');
      } else {
        toast.error(data.message || 'Login failed');
      }
    } catch (err) {
      toast.error('Backend connection failed. Make sure the server is running on port 3001.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left side */}
      <div className="flex-1 hidden md:flex flex-col items-center justify-center p-10"
        style={{ background: `radial-gradient(ellipse at 30% 50%, rgba(59,130,246,0.1) 0%, transparent 60%), hsl(var(--background))` }}>
        <div className="flex items-center gap-3 mb-10">
          <div className="w-11 h-11 rounded-xl gradient-bg-primary flex items-center justify-center text-xl font-extrabold text-primary-foreground font-display">M</div>
          <span className="text-xl font-bold">MOOC <span className="text-primary">DBMS</span></span>
        </div>
        <div className="text-center max-w-[380px]">
          <h2 className="font-display text-4xl font-extrabold leading-tight mb-4">Continue your learning journey</h2>
          <p className="text-[15px] text-text2 leading-relaxed">Access thousands of courses, track your progress, and connect with expert faculty — all in one place.</p>
        </div>
      </div>

      {/* Right side */}
      <div className="w-full md:w-[440px] flex-shrink-0 bg-card border-l border-border flex flex-col items-center justify-center px-10 py-12 relative">
        <button
          onClick={() => navigate('/')}
          className="absolute top-4 left-4 text-xs font-semibold text-text2 hover:text-primary transition"
        >
          ← Back to Home
        </button>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/15 text-primary text-xs font-semibold mb-6">🎓 Student Login</div>
        <h2 className="font-display text-[28px] font-bold mb-1.5">Welcome back</h2>
        <p className="text-sm text-text2 mb-8">Sign in using your registered details</p>

        <form className="w-full space-y-4" onSubmit={e => { e.preventDefault(); handleLogin(); }}>
          <div>
            <label className="block text-[13px] font-medium text-text2 mb-1.5">Email Address *</label>
            <input className="w-full px-4 py-3 rounded-lg bg-surface2 border border-border text-foreground text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 placeholder:text-text3 transition"
              type="email" placeholder="" value={email} onChange={e => setEmail(e.target.value)} />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-text2 mb-1.5">Password *</label>
            <div className="relative">
              <input className="w-full px-4 py-3 rounded-lg bg-surface2 border border-border text-foreground text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-text3 transition-all duration-300"
                type={showPassword ? 'text' : 'password'} placeholder="********" value={password} onChange={e => setPassword(e.target.value)} disabled={isLoading} />
              <button type="button" onClick={() => setShowPassword(prev => !prev)} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm opacity-70 hover:opacity-100 hover:scale-110 active:scale-95 transition-all focus:outline-none">
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 flex items-center justify-center gap-2 rounded-lg gradient-bg-primary text-primary-foreground font-semibold text-[15px] transition-all hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:hover:scale-100 mt-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Signing In...
              </>
            ) : (
              'Sign In →'
            )}
          </button>
        </form>

        <div className="mt-5 text-center text-[13px] text-text3">
          Don't have an account?{' '}
          <button onClick={() => navigate('/student-register')} className="text-primary font-semibold ml-1 hover:underline">Register here →</button>
        </div>
        <button onClick={() => navigate('/')} className="inline-flex items-center gap-1.5 text-[13px] text-text3 mt-5 hover:text-primary transition">← Back to Home</button>
      </div>
    </div>
  );
};

export default StudentLogin;
