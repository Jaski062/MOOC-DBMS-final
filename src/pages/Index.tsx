import { useNavigate } from 'react-router-dom';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-5 py-10"
      style={{
        background: `radial-gradient(ellipse at 20% 50%, rgba(59,130,246,0.08) 0%, transparent 60%),
                     radial-gradient(ellipse at 80% 20%, rgba(99,102,241,0.08) 0%, transparent 60%),
                     hsl(var(--background))`
      }}>
      <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-full px-4 py-1.5 text-xs font-medium text-sky-400 uppercase tracking-wider mb-8">
        <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse-dot" />
        Learning Management System
      </div>

      <h1 className="font-display text-[clamp(36px,5vw,64px)] font-extrabold leading-[1.1] tracking-tight mb-3 max-w-[680px] mx-auto text-center">
        <span className="gradient-text block">MOOC</span>
        <span className="gradient-text-accent inline-block">enrollment database</span>
      </h1>

      <p className="text-base text-text2 max-w-[540px] mx-auto mb-12 leading-relaxed font-light">
        A powerful database management system for online courses, student profiles, and academic administration.
      </p>

      <div className="flex gap-5 justify-center flex-wrap max-w-[700px] w-full">
        {/* Student Portal */}
        <div
          onClick={() => navigate('/student-login')}
          className="flex-1 min-w-[260px] max-w-[320px] bg-card border border-border rounded-[20px] p-9 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-[0_0_30px_rgba(59,130,246,0.15)] group relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-transparent to-primary/[0.04] opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center text-[26px] mb-5">🎓</div>
            <h3 className="font-display text-[22px] font-bold mb-2">Student Portal</h3>
            <p className="text-sm text-text2 leading-relaxed mb-6">Access your enrolled courses, track progress, and manage your academic profile.</p>
            <button className="flex items-center justify-center gap-2 w-full py-3 rounded-[10px] bg-primary text-primary-foreground font-medium text-sm transition-colors hover:bg-primary/90">
              Enter as Student →
            </button>
          </div>
        </div>

        {/* Admin Portal */}
        <div
          onClick={() => navigate('/admin-login')}
          className="flex-1 min-w-[260px] max-w-[320px] bg-card border border-border rounded-[20px] p-9 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:border-secondary hover:shadow-[0_0_30px_rgba(99,102,241,0.15)] group relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-transparent to-secondary/[0.04] opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-secondary/15 flex items-center justify-center text-[26px] mb-5">🛡️</div>
            <h3 className="font-display text-[22px] font-bold mb-2">Admin Panel</h3>
            <p className="text-sm text-text2 leading-relaxed mb-6">Manage courses, students, faculty assignments, and system-wide settings.</p>
            <button className="flex items-center justify-center gap-2 w-full py-3 rounded-[10px] gradient-bg-admin text-secondary-foreground font-medium text-sm transition-colors hover:opacity-90">
              Enter as Admin →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
