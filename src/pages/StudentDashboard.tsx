import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, courseEmojis, courseColors } from '@/stores/useStore';
import type { Course, Enrollment } from '@/stores/useStore';
import { api } from '@/services/api';
import { Loader2, Play, BookOpen, Clock, Users, GraduationCap, X, CheckCircle2, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import CertificateTemplate from '@/components/CertificateTemplate';

const StatusBadge = ({ status }: { status: string }) => {
  const cls = status === 'Active' ? 'bg-success/10 text-success' : status === 'Completed' ? 'bg-success/10 text-success' : status === 'Pending' ? 'bg-warning/10 text-warning' : 'bg-text3/15 text-text3';
  return <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${cls}`}><span className="w-[5px] h-[5px] rounded-full bg-current" />{status}</span>;
};

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { currentUser, courses, enrollments, logout, handleCoursePayment, deleteEnrollment } = useStore();
  const [liveCourses, setLiveCourses] = useState<Course[]>(courses);
  const [activeTab, setActiveTab] = useState('overview');
  const [courseFilter, setCourseFilter] = useState('all');
  const [browseSearch, setBrowseSearch] = useState('');
  const [browseCategory, setBrowseCategory] = useState('All');
  const [browseView, setBrowseView] = useState<'grid' | 'list'>('grid');
  const [browseSort, setBrowseSort] = useState('name');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewCourse, setPreviewCourse] = useState<any>(null);
  const [isEnrollLoading, setIsEnrollLoading] = useState(false);
  const [certData, setCertData] = useState<any>(null);
  const certRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currentUser) {
      navigate('/student-login');
      return;
    }
    
    // Fetch live relational courses from backend mapping enrolled counts
    api.courses.getAll()
      .then(data => {
        if (Array.isArray(data)) {
          setLiveCourses(data.map((c: any) => ({
            ...c,
            enrolled: c.students?.length || 0
          })));
        }
      })
      .catch(err => console.error("Failed to fetch dashboard courses", err));
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const myEnrollments = enrollments.filter(e => Number(e.userId) === Number(currentUser.id));
  const completed = myEnrollments.filter(e => e.status === 'Completed').length;
  const certs = completed;
  const myEnrolledIds = myEnrollments.map(e => e.courseId);

  const filteredMyCourses = courseFilter === 'all' ? myEnrollments :
    courseFilter === 'in-progress' ? myEnrollments.filter(e => e.status === 'Active') :
    myEnrollments.filter(e => e.status === 'Completed');

  // Browse
  let browseCourses = liveCourses.filter(c => {
    const matchCat = browseCategory === 'All' || c.category === browseCategory;
    const q = browseSearch.toLowerCase();
    const matchQ = !q || c.name.toLowerCase().includes(q) || c.faculty.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
    return matchCat && matchQ;
  });
  if (browseSort === 'enrolled') browseCourses = [...browseCourses].sort((a, b) => b.enrolled - a.enrolled);
  else if (browseSort === 'credits') browseCourses = [...browseCourses].sort((a, b) => b.credits - a.credits);
  else browseCourses = [...browseCourses].sort((a, b) => a.name.localeCompare(b.name));

  const handleEnroll = async (courseId: string) => {
    if (!currentUser) return;
    setIsEnrollLoading(true);
    try {
      // Use the new payment handler
      const success = await handleCoursePayment(courseId, currentUser);
      if (success) {
        toast.success('Successfully enrolled after payment!');
        setSelectedCourseId(null);
      } else {
        toast.error('Payment failed or cancelled.');
      }
    } catch (err) {
      toast.error('Enrollment failed.');
    } finally {
      setIsEnrollLoading(false);
    }
  };

  const handleUnenroll = async (e: React.MouseEvent, enrollmentId: string | number) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to unenroll from this course? Your progress will be permanently lost.")) {
      await deleteEnrollment(enrollmentId);
      toast.success("Successfully unenrolled.");
    }
  };

  const openPreview = async (courseId: string) => {
    setSelectedCourseId(courseId);
    setIsPreviewLoading(true);
    try {
      const data = await api.courses.getById(courseId);
      setPreviewCourse(data);
    } catch (err) {
      toast.error('Failed to load course details.');
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const handleDownloadCert = async (enr: Enrollment, course: Course) => {
    setCertData({ studentName: `${currentUser.fname} ${currentUser.lname}`, courseName: course.name, date: enr.date || new Date().toLocaleDateString(), certificateId: `CERT-${enr.id}` });
    
    // Give it a tick to render
    setTimeout(async () => {
      if (!certRef.current) return;
      try {
        const canvas = await html2canvas(certRef.current, { scale: 2 });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('landscape', 'px', [800, 600]);
        pdf.addImage(imgData, 'PNG', 0, 0, 800, 600);
        pdf.save(`${course.name.replace(/\s+/g, '_')}_Certificate.pdf`);
        toast.success('Certificate downloaded! 🎓');
      } catch (err) {
        toast.error('Failed to generate PDF.');
        console.error(err);
      } finally {
        setCertData(null);
      }
    }, 100);
  };

  const handleLogout = () => { logout(); navigate('/'); };
  const handleBackToLogin = () => { logout(); navigate('/student-login'); };

  const categories = ['All', 'Computer Science', 'Data Science', 'Mathematics', 'Engineering', 'Business', 'Science'];

  const renderCourseCard = (c: Course, enr?: Enrollment) => {
    const emoji = courseEmojis[c.category] || '📚';
    const bg = courseColors[c.category] || 'linear-gradient(135deg, #1e2a42, #0f1a2a)';
    const isEnrolled = myEnrolledIds.includes(c.id);
    const isFull = c.enrolled >= c.maxEnroll;
    const pct = Math.round((c.enrolled / c.maxEnroll) * 100);
    const seatsLeft = c.maxEnroll - c.enrolled;

    return (
      <div key={c.id} className="bg-card glass-card border border-border rounded-xl overflow-hidden smooth-hover animate-slide-up group">
        <div className="h-[120px] flex items-center justify-center text-[50px] cursor-pointer overflow-hidden relative" style={{ background: bg }} onClick={() => isEnrolled ? navigate(`/student-course/${c.id}`) : openPreview(c.id)}>
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-500 flex items-center justify-center">
             {!isEnrolled && <div className="opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold text-white border border-white/30">Preview Details</div>}
          </div>
          <span className="group-hover:scale-125 group-hover:rotate-6 transition-transform duration-700 ease-out">{emoji}</span>
        </div>
        <div className="p-4 relative">
          <div className="text-[11px] text-text3 font-bold uppercase tracking-widest mb-1">{c.id} <span className="ml-1.5 px-2 py-0.5 bg-primary/10 text-primary rounded-full text-[9px] font-bold">{c.category}</span></div>
          <div className="font-display text-base font-bold mb-1 cursor-pointer group-hover:text-primary transition-colors truncate" onClick={() => isEnrolled ? navigate(`/student-course/${c.id}`) : openPreview(c.id)} title={c.name}>{c.name}</div>
          <div className="text-[13px] text-text2 mb-4 flex items-center gap-1.5 font-medium opacity-80"><span>👨‍🏫</span> {c.faculty}</div>
          <div className="flex gap-4 mb-4">
            <span className="text-[11px] text-text3 font-bold flex items-center gap-1.5 opacity-70 group-hover:opacity-100 transition-opacity"><Clock size={14} className="text-primary"/> {c.duration}</span>
            <span className="text-[11px] text-text3 font-bold flex items-center gap-1.5 opacity-70 group-hover:opacity-100 transition-opacity"><BookOpen size={14} className="text-secondary"/> {c.credits} Credits</span>
          </div>
          {enr && (
            <div className="mt-3">
              <div className="bg-surface3 h-1 rounded-full overflow-hidden"><div className="h-full progress-bar-fill rounded-full" style={{ width: `${enr.progress}%` }} /></div>
              <div className="text-xs text-text2 mt-1">{enr.progress}% Complete</div>
            </div>
          )}
          {!enr && (
            <div className="mt-3">
               <div className="h-1 bg-surface3 rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: pct >= 90 ? '#ef4444' : pct >= 70 ? '#f59e0b' : '#10b981' }} />
              </div>
              <div className="text-[11px] text-text3 mt-1.5 flex justify-between">
                <span>{isFull ? '🔴 No seats' : `🟢 ${seatsLeft} seats left`}</span>
                <span className="font-medium text-text2">{pct}% filled</span>
              </div>
            </div>
          )}
        </div>
        <div className="p-3 border-t border-border">
            {isEnrolled ? (
              <div className="flex gap-2">
                <button onClick={(e) => { e.stopPropagation(); navigate(`/student-course/${c.id}`); }} className="flex-1 py-2.5 rounded-lg border border-primary/30 bg-primary/5 text-primary text-[13px] font-bold hover:bg-primary hover:text-white transition-all button-glow">Open Course</button>
                <button onClick={(e) => handleUnenroll(e, enr!.id)} className="px-3 rounded-lg border border-destructive/30 bg-destructive/5 text-destructive font-bold hover:bg-destructive hover:text-white transition-all" title="Unenroll from this course">⛔</button>
              </div>
            ) : isFull || c.status === 'Inactive' ? (
              <button disabled className="w-full py-2.5 rounded-lg bg-surface3 text-text3 text-[13px] font-semibold cursor-default">🚫 {isFull ? 'Full' : 'Unavailable'}</button>
            ) : (
              <button onClick={() => openPreview(c.id)} className="w-full py-2.5 rounded-lg gradient-bg-primary text-primary-foreground text-[13px] font-bold hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all button-glow">View & Enroll →</button>
            )}
          </div>
        </div>
      );
  };

  const navItems = [
    { id: 'overview', icon: '🏠', label: 'Dashboard', section: 'Main' },
    { id: 'my-courses', icon: '📋', label: 'My Enrollments', badge: myEnrollments.length, section: 'Learning' },
    { id: 'browse', icon: '🔍', label: 'Browse Courses', section: 'Learning' },
    { id: 'profile', icon: '👤', label: 'My Profile', section: 'Account' },
    { id: 'certificates', icon: '🏆', label: 'Certificates', badge: certs || undefined, section: 'Account' },
    { id: 'progress', icon: '📈', label: 'My Progress', section: 'Account' },
  ];

  let lastSection = '';

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-[272px] flex-shrink-0 bg-card border-r border-border flex flex-col sticky top-0 h-screen overflow-y-auto hidden lg:flex">
        <div className="p-4">
          <div className="flex items-center gap-2.5 px-2 pb-5 border-b border-border mb-2">
            <div className="w-[38px] h-[38px] rounded-[11px] gradient-bg-primary flex items-center justify-center text-[17px] font-extrabold text-primary-foreground font-display flex-shrink-0">M</div>
            <span className="font-bold">MOOC</span>
          </div>
          <div className="flex gap-1.5 pt-3 pb-1">
            <div className="flex-1 bg-surface2 border border-border rounded-lg p-2 text-center">
              <div className="text-base font-bold text-primary font-display leading-none">{myEnrollments.length}</div>
              <div className="text-[9px] text-text3 font-semibold uppercase tracking-wider mt-0.5">Enrolled</div>
            </div>
            <div className="flex-1 bg-surface2 border border-border rounded-lg p-2 text-center">
              <div className="text-base font-bold text-primary font-display leading-none">{completed}</div>
              <div className="text-[9px] text-text3 font-semibold uppercase tracking-wider mt-0.5">Done</div>
            </div>
            <div className="flex-1 bg-surface2 border border-border rounded-lg p-2 text-center">
              <div className="text-base font-bold text-primary font-display leading-none">{certs}</div>
              <div className="text-[9px] text-text3 font-semibold uppercase tracking-wider mt-0.5">Certs</div>
            </div>
          </div>

          {navItems.map(item => {
            const showSection = item.section !== lastSection;
            lastSection = item.section;
            return (
              <div key={item.id}>
                {showSection && (
                  <div className="text-[10px] font-bold tracking-[0.1em] uppercase text-text3 mt-5 mb-1.5 px-2 flex items-center gap-1.5">
                    {item.section}<div className="flex-1 h-px bg-border" />
                  </div>
                )}
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-[10px] text-[13.5px] font-medium transition relative ${activeTab === item.id ? 'bg-primary/[0.18] text-primary border border-primary/[0.18]' : 'text-text2 hover:bg-surface2 hover:text-foreground border border-transparent'}`}
                >
                  {activeTab === item.id && <div className="absolute left-[-16px] top-1/2 -translate-y-1/2 w-[3px] h-[60%] bg-primary rounded-r" />}
                  <span className="w-[22px] text-center text-base">{item.icon}</span>
                  {item.label}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className={`ml-auto text-[10px] font-bold px-[7px] py-[2px] rounded-full min-w-[20px] text-center ${item.id === 'certificates' ? 'bg-success text-success-foreground' : 'bg-primary text-primary-foreground'}`}>{item.badge}</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
        <div className="mt-auto p-4 border-t border-border">
          <div className="bg-surface2 border border-border rounded-xl p-3 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full gradient-bg-primary flex items-center justify-center text-sm font-bold text-primary-foreground flex-shrink-0">{currentUser.fname[0]}{currentUser.lname[0]}</div>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-semibold truncate">{currentUser.fname} {currentUser.lname}</div>
              <div className="text-[11px] text-text3">Student · Active</div>
            </div>
            <button onClick={handleLogout} className="text-text3 hover:text-destructive transition text-base p-1 rounded-md hover:bg-destructive/10" title="Logout">⏻</button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex items-center justify-between px-8 py-5 border-b border-border bg-card sticky top-0 z-10">
          <div className="font-display text-xl font-bold">
            {activeTab === 'overview' ? 'Dashboard' : activeTab === 'my-courses' ? 'My Enrollments' : activeTab === 'browse' ? 'Browse Courses' : activeTab === 'profile' ? 'My Profile' : activeTab === 'certificates' ? 'Certificates' : 'My Progress'}
          </div>
          <button onClick={handleBackToLogin} className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-text2 hover:text-primary hover:border-primary transition">
            ← Back to Login
          </button>
        </div>
        <div className="p-8">

          {/* Overview */}
          {activeTab === 'overview' && (
            <div className="animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
                {[
                  { icon: '📋', val: myEnrollments.length, label: 'My Enrollments', trend: `+${myEnrollments.length}`, color: 'primary' },
                  { icon: '✅', val: completed, label: 'Completed', trend: `+${completed}`, color: 'success' },
                  { icon: '🔍', val: liveCourses.filter(c => !myEnrolledIds.includes(c.id) && c.status !== 'Inactive').length, label: 'Available', trend: '+New', color: 'sky' },
                  { icon: '🏆', val: certs, label: 'Certificates', color: 'warning' },
                ].map((s, i) => (
                  <div key={i} className="bg-card border border-border rounded-lg p-5 hover:border-primary hover:-translate-y-0.5 transition cursor-pointer" onClick={() => i === 0 ? setActiveTab('my-courses') : i === 2 ? setActiveTab('browse') : undefined}>
                    <div className="flex items-center justify-between mb-3.5">
                      <div className="w-10 h-10 rounded-[10px] bg-primary/10 flex items-center justify-center text-lg">{s.icon}</div>
                      {s.trend && <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-success/10 text-success">{s.trend}</span>}
                    </div>
                    <div className="text-[32px] font-bold font-display mb-1">{s.val}</div>
                    <div className="text-[13px] text-text2">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 mb-7 flex-wrap">
                <button onClick={() => setActiveTab('browse')} className="flex items-center gap-2 px-5 py-3 rounded-[10px] gradient-bg-primary text-primary-foreground font-semibold text-sm transition hover:opacity-90">🔍 Browse & Enroll →</button>
                <button onClick={() => setActiveTab('my-courses')} className="flex items-center gap-2 px-5 py-3 rounded-[10px] bg-card border border-border text-text2 font-medium text-sm hover:border-primary hover:text-primary transition">📋 View Enrollments</button>
                <button onClick={() => setActiveTab('progress')} className="flex items-center gap-2 px-5 py-3 rounded-[10px] bg-card border border-border text-text2 font-medium text-sm hover:border-success hover:text-success transition">📈 Track Progress</button>
              </div>

              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-lg font-bold">Courses In Progress</h3>
                <button onClick={() => setActiveTab('my-courses')} className="text-sm text-text2 bg-surface2 border border-border px-4 py-2 rounded-lg hover:border-primary hover:text-primary transition">View All →</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {myEnrollments.filter(e => e.status === 'Active').slice(0, 6).map(e => {
                  const c = liveCourses.find(x => x.id === e.courseId);
                  return c ? renderCourseCard(c, e) : null;
                })}
                {myEnrollments.filter(e => e.status === 'Active').length === 0 && (
                  <div className="col-span-full text-center py-16 text-text3"><div className="text-5xl mb-4">📭</div><p>No active courses</p></div>
                )}
              </div>
            </div>
          )}

          {/* My Courses */}
          {activeTab === 'my-courses' && (
            <div className="animate-fade-in">
              <div className="flex gap-0.5 bg-surface2 rounded-lg p-1 w-fit mb-6">
                {['all', 'in-progress', 'completed'].map(f => (
                  <button key={f} onClick={() => setCourseFilter(f)}
                    className={`px-5 py-2 rounded-md text-sm font-medium transition ${courseFilter === f ? 'bg-card text-foreground shadow-md' : 'text-text2 hover:text-foreground'}`}>
                    {f === 'all' ? 'All' : f === 'in-progress' ? 'In Progress' : 'Completed'}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_1fr] gap-5">
                <div>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filteredMyCourses.map(e => {
                      const c = liveCourses.find(x => x.id === e.courseId);
                      return c ? renderCourseCard(c, e) : null;
                    })}
                    {filteredMyCourses.length === 0 && (
                      <div className="col-span-full text-center py-16 text-text3"><div className="text-5xl mb-4">📭</div><p>No active courses</p></div>
                    )}
                  </div>
                </div>

                <aside className="bg-card border border-border rounded-lg p-4 h-fit">
                  <h3 className="text-sm font-semibold mb-3">Course Details</h3>
                  <div className="text-text3 text-sm">Click “Open Course” on a card to go to the dedicated course page with modules and lectures.</div>
                </aside>
              </div>
            </div>
          )}

          {/* Browse */}
          {activeTab === 'browse' && (
            <div className="animate-fade-in">
              <div className="bg-gradient-to-r from-primary/[0.08] to-secondary/[0.08] border border-border rounded-lg p-7 mb-6 flex items-center justify-between flex-wrap gap-5">
                <div>
                  <h2 className="font-display text-[26px] font-extrabold mb-1">🔍 Explore Courses</h2>
                  <p className="text-sm text-text2">Discover courses taught by expert faculty</p>
                </div>
                <div className="flex gap-7">
                  <div><div className="text-[22px] font-bold text-primary font-display">{liveCourses.length}</div><div className="text-[11px] text-text3">Total</div></div>
                  <div><div className="text-[22px] font-bold text-primary font-display">{liveCourses.filter(c => c.enrolled < c.maxEnroll && c.status !== 'Inactive').length}</div><div className="text-[11px] text-text3">Available</div></div>
                  <div><div className="text-[22px] font-bold text-primary font-display">{myEnrollments.length}</div><div className="text-[11px] text-text3">Enrolled</div></div>
                </div>
              </div>

              <div className="flex gap-3 flex-wrap mb-5">
                <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-card border border-border rounded-lg px-3.5 py-2.5">
                  <span className="text-text3">🔍</span>
                  <input className="bg-transparent border-none outline-none text-foreground text-sm w-full placeholder:text-text3" placeholder="Search..." value={browseSearch} onChange={e => setBrowseSearch(e.target.value)} />
                </div>
                <select className="px-3.5 py-2.5 rounded-lg bg-card border border-border text-text2 text-[13px] outline-none" value={browseSort} onChange={e => setBrowseSort(e.target.value)}>
                  <option value="name">Sort: Name</option><option value="enrolled">Sort: Popular</option><option value="credits">Sort: Credits</option>
                </select>
              </div>

              <div className="flex gap-2 flex-wrap mb-5">
                {categories.map(cat => (
                  <button key={cat} onClick={() => setBrowseCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${browseCategory === cat ? 'bg-primary/15 border-primary text-primary' : 'bg-card border-border text-text2 hover:border-primary hover:text-primary'}`}>
                    {cat}
                  </button>
                ))}
              </div>

              <div className="text-xs text-text3 mb-4">{browseCourses.length} courses</div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {browseCourses.map(c => renderCourseCard(c))}
                {browseCourses.length === 0 && (
                  <div className="col-span-full text-center py-16 text-text3"><div className="text-5xl mb-3">🔎</div><p>No courses found</p></div>
                )}
              </div>
            </div>
          )}

          {/* Profile */}
          {activeTab === 'profile' && (
            <div className="animate-fade-in">
              <div className="bg-card border border-border rounded-lg p-7 mb-6 flex items-center gap-6">
                <div className="w-[72px] h-[72px] rounded-full gradient-bg-primary flex items-center justify-center text-[28px] font-bold text-primary-foreground flex-shrink-0">{currentUser.fname[0]}{currentUser.lname[0]}</div>
                <div>
                  <h2 className="font-display text-2xl font-bold mb-1">{currentUser.fname} {currentUser.lname}</h2>
                  <p className="text-sm text-text2">Student ID: {currentUser.id} · {currentUser.qual} in {currentUser.major}</p>
                  <div className="mt-2"><StatusBadge status={currentUser.status} /></div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { title: 'Personal', rows: [['Full Name', `${currentUser.fname} ${currentUser.lname}`], ['Age', currentUser.age], ['Gender', currentUser.gender], ['DOB', currentUser.dob], ['Nationality', currentUser.nationality]] },
                  { title: 'Academic', rows: [['Student ID', currentUser.id], ['Qualification', currentUser.qual], ['Major', currentUser.major], ['Courses', myEnrollments.length]] },
                  { title: 'Contact', rows: [['Email', currentUser.email], ['Phone', currentUser.phone], ['Emergency', currentUser.emerg || 'N/A']] },
                  { title: 'Address', rows: [['Address', currentUser.address || 'N/A'], ['City', currentUser.city || 'N/A'], ['State', currentUser.state || 'N/A']] },
                ].map(card => (
                  <div key={card.title} className="bg-card border border-border rounded-lg p-5">
                    <h4 className="text-sm font-semibold text-text2 uppercase tracking-wider mb-4">{card.title}</h4>
                    {card.rows.map(([label, val]) => (
                      <div key={String(label)} className="flex items-start justify-between py-2.5 border-b border-border/50 last:border-none">
                        <span className="text-[13px] text-text3">{label}</span>
                        <span className="text-[13px] font-medium text-right">{String(val)}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certificates */}
          {activeTab === 'certificates' && (
            <div className="animate-fade-in">
              <h3 className="font-display text-lg font-bold mb-5">🏆 My Certificates</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {myEnrollments.filter(e => e.status === 'Completed').map(e => {
                  const c = liveCourses.find(x => x.id === e.courseId);
                  if (!c) return null;
                  return (
                    <div key={e.id} className="bg-card border border-warning rounded-lg overflow-hidden group hover:shadow-lg transition-all duration-300">
                      <div className="h-[120px] flex items-center justify-center text-5xl relative group-hover:scale-110 transition-transform duration-500" style={{ background: 'linear-gradient(135deg, #2d2212, #1a1400)' }}>🏆</div>
                      <div className="p-4">
                        <div className="text-[11px] text-text3 font-semibold tracking-wider mb-0.5">{c.id}</div>
                        <div className="font-display font-bold mb-1 group-hover:text-primary transition-colors">Certificate of Completion</div>
                        <div className="text-[13px] text-text2 line-clamp-1 mb-3">{c.name}</div>
                        <div className="flex items-center justify-between pt-3 border-t border-border/50">
                          <div className="text-[11px] text-text3 flex items-center gap-1.5 font-medium uppercase tracking-tight">📅 {String(e.date).split('T')[0]}</div>
                          <button 
                            onClick={() => handleDownloadCert(e, c)} 
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary/10 text-primary hover:bg-primary hover:text-white text-[11px] font-bold transition-all transform active:scale-95 group/btn"
                            title="Download PDF"
                          >
                            <Download size={12} className="group-hover/btn:scale-125 transition-transform" />
                            PDF
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {completed === 0 && <div className="col-span-full text-center py-16 text-text3"><div className="text-5xl mb-4">🏆</div><p>Complete courses to earn certificates!</p></div>}
              </div>
            </div>
          )}

          {/* Progress */}
          {activeTab === 'progress' && (
            <div className="animate-fade-in">
              <h3 className="font-display text-lg font-bold mb-5">📈 My Progress</h3>
              {myEnrollments.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                    <div className="bg-card border border-border rounded-lg p-5"><div className="text-2xl font-bold font-display">{myEnrollments.length}</div><div className="text-[13px] text-text2">Total Enrolled</div></div>
                    <div className="bg-card border border-border rounded-lg p-5"><div className="text-2xl font-bold font-display">{Math.round(myEnrollments.reduce((a, e) => a + e.progress, 0) / myEnrollments.length)}%</div><div className="text-[13px] text-text2">Avg. Progress</div></div>
                    <div className="bg-card border border-border rounded-lg p-5"><div className="text-2xl font-bold font-display">{completed}</div><div className="text-[13px] text-text2">Completed</div></div>
                    <div className="bg-card border border-border rounded-lg p-5"><div className="text-2xl font-bold font-display">{myEnrollments.filter(e => e.status === 'Active').length}</div><div className="text-[13px] text-text2">In Progress</div></div>
                  </div>
                  <div className="bg-card border border-border rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead><tr className="border-b border-border bg-surface2">
                        {['Course', 'Faculty', 'Duration', 'Progress', 'Status', 'Enrolled'].map(h => (
                          <th key={h} className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-text3">{h}</th>
                        ))}
                      </tr></thead>
                      <tbody>
                        {myEnrollments.map(e => {
                          const c = liveCourses.find(x => x.id === e.courseId);
                          if (!c) return null;
                          return (
                            <tr key={e.id} className="border-b border-border/60 hover:bg-surface2 transition">
                              <td className="px-4 py-3 text-sm">{c.name}</td>
                              <td className="px-4 py-3 text-[13px] text-text2">{c.faculty}</td>
                              <td className="px-4 py-3 text-[13px]">{c.duration}</td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-24 bg-surface3 h-1.5 rounded-full overflow-hidden"><div className="h-full progress-bar-fill rounded-full" style={{ width: `${e.progress}%` }} /></div>
                                  <span className="text-xs font-semibold text-primary">{e.progress}%</span>
                                </div>
                              </td>
                              <td className="px-4 py-3"><StatusBadge status={e.status} /></td>
                              <td className="px-4 py-3 text-[13px] text-text3">{e.date}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="text-center py-16 text-text3"><div className="text-5xl mb-4">📈</div><p>No courses enrolled yet</p>
                  <button onClick={() => setActiveTab('browse')} className="mt-4 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm">Browse Courses →</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Course Preview Modal */}
      {selectedCourseId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setSelectedCourseId(null)} />
          <div className="bg-card border border-border w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-2xl relative z-10 overflow-hidden flex flex-col animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
            {/* Header */}
            <div className="p-6 border-b border-border flex items-start justify-between bg-surface1">
              <div className="flex gap-4">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl shadow-inner border border-border/50" 
                     style={{ background: previewCourse ? courseColors[previewCourse.category] || '#1e2a42' : '#1e2a42' }}>
                  {previewCourse ? courseEmojis[previewCourse.category] || '📚' : '📚'}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20">
                      {previewCourse?.id || '...'}
                    </span>
                    <span className="text-xs text-text3 font-medium">{previewCourse?.category}</span>
                  </div>
                  <h2 className="text-2xl font-bold font-display leading-tight">{previewCourse?.name || 'Loading Course...'}</h2>
                  <p className="text-sm text-text2 mt-1">👨‍🏫 {previewCourse?.faculty} · {previewCourse?.dept}</p>
                </div>
              </div>
              <button onClick={() => setSelectedCourseId(null)} className="p-2 rounded-full hover:bg-surface3 transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
              {isPreviewLoading ? (
                <div className="py-20 flex flex-col items-center justify-center">
                  <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
                  <p className="text-sm text-text3">Fetching course curriculum...</p>
                </div>
              ) : (
                <>
                  {/* Stats Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-surface2 rounded-xl p-4 border border-border/50">
                      <div className="flex items-center gap-2 text-text3 text-xs font-semibold mb-1 uppercase tracking-wider">
                        <Clock size={14} className="text-primary" /> Duration
                      </div>
                      <div className="text-lg font-bold">{previewCourse?.duration}</div>
                    </div>
                    <div className="bg-surface2 rounded-xl p-4 border border-border/50">
                      <div className="flex items-center gap-2 text-text3 text-xs font-semibold mb-1 uppercase tracking-wider">
                        <Users size={14} className="text-success" /> Hours
                      </div>
                      <div className="text-lg font-bold">{previewCourse?.totalHours} hrs</div>
                    </div>
                    <div className="bg-surface2 rounded-xl p-4 border border-border/50">
                      <div className="flex items-center gap-2 text-text3 text-xs font-semibold mb-1 uppercase tracking-wider">
                        <GraduationCap size={14} className="text-purple-400" /> Credits
                      </div>
                      <div className="text-lg font-bold">{previewCourse?.credits} Units</div>
                    </div>
                    <div className="bg-surface2 rounded-xl p-4 border border-border/50">
                      <div className="flex items-center gap-2 text-text3 text-xs font-semibold mb-1 uppercase tracking-wider">
                        <CheckCircle2 size={14} className="text-warning" /> Quizzes
                      </div>
                      <div className="text-lg font-bold">{previewCourse?.modules?.reduce((acc: number, m: any) => acc + (m.quizzes?.length || 0), 0)} Total</div>
                    </div>
                  </div>

                  {/* Description */}
                  <section>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-text3 mb-3 border-b border-border pb-2">About this Course</h3>
                    <p className="text-text2 text-[15px] leading-relaxed">
                      {previewCourse?.description || "No description available for this course yet. This comprehensive curriculum covers both theoretical foundations and practical implementations."}
                    </p>
                  </section>

                  {/* Modules */}
                  <section>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-text3 mb-4 border-b border-border pb-2">Course Curriculum ({previewCourse?.modules?.length} Modules)</h3>
                    <div className="space-y-3">
                      {previewCourse?.modules?.map((mod: any, idx: number) => (
                        <div key={mod.id} className="bg-surface1 border border-border rounded-xl p-4 hover:border-primary/30 transition-colors group">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <span className="w-7 h-7 rounded-lg bg-surface3 flex items-center justify-center text-xs font-bold text-text3">
                                {idx + 1}
                              </span>
                              <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">{mod.title}</h4>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="text-[11px] font-medium text-text3 flex items-center gap-1">
                                  <Play size={12} /> {mod.videoLinks?.length} Videos
                                </span>
                                <span className="text-[11px] font-medium text-text3 flex items-center gap-1">
                                  <BookOpen size={12} /> {mod.quizzes?.length} Quizzes
                                </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-border bg-surface1 flex items-center justify-between gap-4">
              <button 
                onClick={() => setSelectedCourseId(null)}
                className="px-6 py-3 rounded-xl border border-border text-sm font-bold hover:bg-surface2 transition-colors"
                disabled={isEnrollLoading}
              >
                Close
              </button>
              <button 
                onClick={() => previewCourse && handleEnroll(previewCourse.id)}
                disabled={isPreviewLoading || isEnrollLoading || previewCourse?.enrolled >= previewCourse?.maxEnroll}
                className="flex-1 px-6 py-3 rounded-xl gradient-bg-primary text-primary-foreground font-bold text-[15px] shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:grayscale disabled:scale-100 flex items-center justify-center gap-2"
              >
                {isEnrollLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Enrolling...
                  </>
                ) : previewCourse?.enrolled >= previewCourse?.maxEnroll ? (
                  "Course Full"
                ) : (
                  "Enroll for ₹1 →"
                )}
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Hidden Certificate for Generator */}
      {certData && (
        <div style={{ position: 'absolute', left: '-9999px', top: '0' }}>
           <CertificateTemplate ref={certRef} {...certData} />
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
