import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, courseEmojis } from '@/stores/useStore';
import type { Course, Student, CourseModule, Question, Quiz } from '@/stores/useStore';
import { toast } from 'sonner';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AdminSidebar } from '@/components/AdminSidebar';

const StatusBadge = ({ status }: { status: string }) => {
  const cls = status === 'Active' ? 'bg-success/10 text-success' : status === 'Completed' ? 'bg-success/10 text-success' : status === 'Pending' ? 'bg-warning/10 text-warning' : status === 'Upcoming' ? 'bg-primary/10 text-primary' : 'bg-text3/15 text-text3';
  return <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${cls}`}><span className="w-[5px] h-[5px] rounded-full bg-current" />{status}</span>;
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const store = useStore();
  const { isAdmin, fetchData, courses, students, enrollments, addCourse, updateCourse, deleteCourse, addStudent, updateStudent, deleteStudent, addEnrollment, deleteEnrollment, updateEnrollmentProgress } = store;
  
  useEffect(() => {
    if (fetchData) fetchData();
  }, [fetchData]);

  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state
  const [modalType, setModalType] = useState<string | null>(null);
  const [editId, setEditId] = useState('');

  // Course form
  const [cForm, setCForm] = useState({ 
    id: '', 
    name: '', 
    faculty: '', 
    dept: '', 
    duration: '', 
    category: 'Computer Science', 
    credits: 0, 
    maxEnroll: 0, 
    status: 'Active' as Course['status'], 
    description: '', 
    modules: [] as Array<CourseModule> 
  });
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [newModuleLink, setNewModuleLink] = useState('');
  const [newModuleLectures, setNewModuleLectures] = useState(1);
  
  // Quiz management within course modal
  const [editingModuleIdx, setEditingModuleIdx] = useState<number | null>(null);
  const [tempQuestions, setTempQuestions] = useState<Question[]>([]);
  const [newQText, setNewQText] = useState('');
  const [newQOptions, setNewQOptions] = useState(['', '', '', '']);
  const [newQAnswer, setNewQAnswer] = useState('');

  // Student form
  const [sForm, setSForm] = useState({ id: '', fname: '', lname: '', age: 0, gender: 'Male', dob: '', nationality: '', qual: "Bachelor's", major: '', email: '', password: 'password123', phone: '', emerg: '', address: '', city: '', state: '', status: 'Active' as Student['status'] });

  // Enrollment form
  const [eStudent, setEStudent] = useState('');
  const [eCourse, setECourse] = useState('');
  const [eStatus, setEStatus] = useState('Active');

  useEffect(() => {
    if (!isAdmin) navigate('/admin-login');
  }, [isAdmin, navigate]);

  if (!isAdmin) return null;

  const faculty = [...new Set(courses.map(c => c.faculty))];

  const openCourseModal = (course?: Course) => {
    if (course) {
      setEditId(course.id);
      setCForm({ id: course.id, name: course.name, faculty: course.faculty, dept: course.dept, duration: course.duration, category: course.category, credits: course.credits, maxEnroll: course.maxEnroll, status: course.status, description: course.description, modules: course.modules ?? [] });
    } else {
      setEditId('');
      setCForm({ id: '', name: '', faculty: '', dept: '', duration: '', category: 'Computer Science', credits: 0, maxEnroll: 0, status: 'Active', description: '', modules: [] });
    }
    setModalType('course');
  };

  const saveCourseForm = () => {
    if (!cForm.id || !cForm.name) return toast.error('Course ID and Name required');
    if (editId) {
      updateCourse(editId, { ...cForm, enrolled: courses.find(c => c.id === editId)?.enrolled || 0 });
      toast.success('Course updated ✅');
    } else {
      const ok = addCourse({ ...cForm, enrolled: 0 });
      if (!ok) return toast.error('Course ID exists');
      toast.success('Course added 🎉');
    }
    setModalType(null);
  };

  const addModuleToCourse = () => {
    if (!newModuleTitle.trim() || !newModuleLink.trim()) return toast.error('Module title and primary video link are required');
    const modId = `${cForm.id}-M${(cForm.modules?.length ?? 0) + 1}`;
    setCForm(current => ({
      ...current,
      modules: [...(current.modules ?? []), {
        id: modId,
        title: newModuleTitle.trim(),
        lectures: newModuleLectures || 1,
        quizzes: [],
        videoLinks: [newModuleLink.trim()],
      }],
    }));
    setNewModuleTitle('');
    setNewModuleLink('');
    setNewModuleLectures(1);
  };

  const removeModuleFromCourse = (index: number) => {
    setCForm(current => ({
      ...current,
      modules: (current.modules ?? []).filter((_, idx) => idx !== index),
    }));
  };

  const openStudentModal = (student?: Student) => {
    if (student) {
      setEditId(student.id);
      setSForm({ ...student });
    } else {
      setEditId('');
      setSForm({ id: '', fname: '', lname: '', age: 0, gender: 'Male', dob: '', nationality: '', qual: "Bachelor's", major: '', email: '', password: 'password123', phone: '', emerg: '', address: '', city: '', state: '', status: 'Active' });
    }
    setModalType('student');
  };

  const saveStudentForm = () => {
    if (!sForm.fname || !sForm.id) return toast.error('Name and ID required');
    if (editId) {
      updateStudent(editId, sForm);
      toast.success('Student updated ✅');
    } else {
      const ok = addStudent(sForm);
      if (!ok) return toast.error('Student ID exists');
      toast.success('Student added 🎉');
    }
    setModalType(null);
  };

  const openEnrollmentModal = () => {
    setEStudent(students[0]?.id || '');
    setECourse(courses[0]?.id || '');
    setEStatus('Active');
    setModalType('enrollment');
  };

  const saveEnrollmentForm = async () => {
    const ok = await addEnrollment(eStudent, eCourse, eStatus);
    if (!ok) return toast.error('Already enrolled or no seats');
    toast.success('Enrollment created 🎉');
    setModalType(null);
  };

  const handleUpdateProgress = (enrollId: string | number) => {
    const newProg = prompt('Enter new progress (0-100):');
    if (newProg !== null) {
      const val = Math.min(100, Math.max(0, parseInt(newProg) || 0));
      updateEnrollmentProgress(enrollId, val);
      toast.success(`Progress updated to ${val}%`);
    }
  };

  const filteredCourses = courses.filter(c => !searchQuery || c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.id.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredStudents = students.filter(s => !searchQuery || `${s.fname} ${s.lname}`.toLowerCase().includes(searchQuery.toLowerCase()) || s.id.toLowerCase().includes(searchQuery.toLowerCase()));

  const inputCls = "w-full px-4 py-3 rounded-lg bg-surface2 border border-border text-foreground text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 placeholder:text-text3 transition";




  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar activeTab={activeTab} onTabChange={(tab) => { setActiveTab(tab); setSearchQuery(''); }} />

        <div className="flex-1 overflow-y-auto">
          <div className="flex items-center justify-between px-8 py-5 border-b border-border bg-card sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
              <div className="font-display text-xl font-bold">
                {activeTab === 'overview' ? 'Overview' : activeTab === 'courses' ? 'Course Management' : activeTab === 'students' ? 'Student Records' : activeTab === 'enrollments' ? 'Enrollment Management' : 'System Settings'}
              </div>
            </div>
            <div className="flex items-center gap-2 bg-surface2 border border-border rounded-lg px-3.5 py-2">
              <span className="text-text3">🔍</span>
              <input className="bg-transparent border-none outline-none text-foreground text-[13px] w-[200px] placeholder:text-text3" placeholder="Search..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
          </div>
          <div className="p-8">

          {/* Overview */}
          {activeTab === 'overview' && (
            <div className="animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
                {/* Stats Cards */}
                {[
                  { icon: '📚', val: courses.length, label: 'Total Courses', trend: '+3', color: 'primary' },
                  { icon: '👥', val: students.length, label: 'Total Students', trend: `+${students.length}`, color: 'secondary' },
                  { icon: '🎓', val: enrollments.length, label: 'Enrollments', trend: `+${enrollments.length}`, color: 'success' },
                  { icon: '👨‍🏫', val: faculty.length, label: 'Faculty', color: 'warning' },
                ].map((s, i) => (
                  <div key={i} className="bg-card glass-card border border-border rounded-xl p-6 smooth-hover group" style={{ animationDelay: `${i * 100}ms` }}>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 rounded-xl bg-${s.color}/10 flex items-center justify-center text-xl group-hover:scale-110 transition-transform duration-500`}>{s.icon}</div>
                      {s.trend && <span className="text-[10px] font-black tracking-widest px-2.5 py-1 rounded-full bg-success/15 text-success border border-success/20 uppercase">{s.trend}</span>}
                    </div>
                    <div className="text-3xl font-black font-display mb-1 tracking-tight">{s.val}</div>
                    <div className="text-[11px] font-bold text-text3 uppercase tracking-[1px] opacity-70">{s.label}</div>
                  </div>
                ))}
              </div>

              <h3 className="font-display text-lg font-bold mb-4">Recent Students</h3>
              <div className="bg-card border border-border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead><tr className="border-b border-border bg-surface2">
                    {['Student', 'ID', 'Qualification', 'Enrolled', 'Status'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-text3">{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {students.slice(0, 5).map(s => (
                      <tr key={s.id} className="border-b border-border/60 hover:bg-surface2 transition">
                        <td className="px-4 py-3 text-sm">{s.fname} {s.lname}</td>
                        <td className="px-4 py-3"><span className="px-2.5 py-0.5 bg-primary/10 text-primary rounded-full text-[11px] font-semibold">{s.id}</span></td>
                        <td className="px-4 py-3 text-sm">{s.qual}</td>
                        <td className="px-4 py-3 text-sm">{enrollments.filter(e => Number(e.userId) === Number(s.id)).length} courses</td>
                        <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                      </tr>
                    ))}
                    {students.length === 0 && <tr><td colSpan={5} className="text-center py-10 text-text3">No students yet</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Courses */}
          {activeTab === 'courses' && (
            <div className="animate-fade-in">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-lg font-bold">Course Management</h3>
                <button onClick={() => openCourseModal()} className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-[13px] font-semibold hover:bg-primary/90 transition">+ Add Course</button>
              </div>
              <div className="bg-card border border-border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead><tr className="border-b border-border bg-surface2">
                    {['Course ID', 'Course Name', 'Faculty', 'Duration', 'Category', 'Enrolled', 'Status', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-text3 whitespace-nowrap">{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {filteredCourses.map(c => (
                      <tr key={c.id} className="border-b border-border/60 hover:bg-surface2 transition">
                        <td className="px-4 py-3"><span className="px-2.5 py-0.5 bg-primary/10 text-primary rounded-full text-[11px] font-semibold">{c.id}</span></td>
                        <td className="px-4 py-3 text-sm font-medium">{courseEmojis[c.category] || '📚'} {c.name}</td>
                        <td className="px-4 py-3 text-sm text-text2">{c.faculty}</td>
                        <td className="px-4 py-3 text-sm">⏱️ {c.duration}</td>
                        <td className="px-4 py-3"><span className="px-2.5 py-0.5 bg-success/10 text-success rounded-full text-[11px] font-semibold">{c.category}</span></td>
                        <td className="px-4 py-3 text-sm">{c.enrolled}/{c.maxEnroll}</td>
                        <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            <button onClick={() => openCourseModal(c)} className="w-[30px] h-[30px] rounded-[7px] bg-primary/10 text-primary flex items-center justify-center text-[13px] hover:bg-primary hover:text-primary-foreground transition">✏️</button>
                            <button onClick={() => { if (confirm('Delete?')) { deleteCourse(c.id); toast.success('Deleted'); } }} className="w-[30px] h-[30px] rounded-[7px] bg-destructive/10 text-destructive flex items-center justify-center text-[13px] hover:bg-destructive hover:text-destructive-foreground transition">🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Students */}
          {activeTab === 'students' && (
            <div className="animate-fade-in">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-lg font-bold">Student Records</h3>
                <button onClick={() => openStudentModal()} className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-[13px] font-semibold hover:bg-primary/90 transition">+ Add Student</button>
              </div>
              <div className="bg-card border border-border rounded-lg overflow-hidden overflow-x-auto">
                <table className="w-full">
                  <thead><tr className="border-b border-border bg-surface2">
                    {['Student', 'ID', 'Age', 'Qualification', 'Email', 'Phone', 'Status', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-text3 whitespace-nowrap">{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {filteredStudents.map(s => (
                      <tr key={s.id} className="border-b border-border/60 hover:bg-surface2 transition">
                        <td className="px-4 py-3 text-sm font-medium">{s.fname} {s.lname}</td>
                        <td className="px-4 py-3"><span className="px-2.5 py-0.5 bg-primary/10 text-primary rounded-full text-[11px] font-semibold">{s.id}</span></td>
                        <td className="px-4 py-3 text-sm">{s.age}</td>
                        <td className="px-4 py-3 text-sm">{s.qual}</td>
                        <td className="px-4 py-3 text-sm text-text2">{s.email}</td>
                        <td className="px-4 py-3 text-sm text-text2">{s.phone}</td>
                        <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            <button onClick={() => openStudentModal(s)} className="w-[30px] h-[30px] rounded-[7px] bg-primary/10 text-primary flex items-center justify-center text-[13px] hover:bg-primary hover:text-primary-foreground transition">✏️</button>
                            <button onClick={() => { if (confirm('Delete?')) { deleteStudent(s.id); toast.success('Deleted'); } }} className="w-[30px] h-[30px] rounded-[7px] bg-destructive/10 text-destructive flex items-center justify-center text-[13px] hover:bg-destructive hover:text-destructive-foreground transition">🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredStudents.length === 0 && <tr><td colSpan={8} className="text-center py-10 text-text3">No students</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Enrollments */}
          {activeTab === 'enrollments' && (
            <div className="animate-fade-in">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-lg font-bold">Enrollment Management</h3>
                <button onClick={openEnrollmentModal} className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-[13px] font-semibold hover:bg-primary/90 transition">+ New Enrollment</button>
              </div>
              <div className="bg-card border border-border rounded-lg overflow-hidden overflow-x-auto">
                <table className="w-full">
                  <thead><tr className="border-b border-border bg-surface2">
                    {['Student', 'Course', 'Date', 'Progress', 'Status', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-text3 whitespace-nowrap">{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {enrollments.map(e => {
                      const s = students.find(x => Number(x.id) === Number(e.userId));
                      const c = courses.find(x => x.id === e.courseId);
                      if (!s || !c) return null;
                      return (
                        <tr key={e.id} className="border-b border-border/60 hover:bg-surface2 transition">
                          <td className="px-4 py-3 text-sm">{s.fname} {s.lname}</td>
                          <td className="px-4 py-3 text-sm">{c.name}</td>
                          <td className="px-4 py-3 text-sm text-text3">{e.date}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleUpdateProgress(e.id)} title="Click to update">
                              <div className="w-24 bg-surface3 h-1.5 rounded-full overflow-hidden"><div className="h-full progress-bar-fill rounded-full" style={{ width: `${e.progress}%` }} /></div>
                              <span className="text-xs font-semibold text-primary">{e.progress}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-3"><StatusBadge status={e.status} /></td>
                          <td className="px-4 py-3">
                            <button onClick={() => { if (confirm('Remove?')) { deleteEnrollment(e.id); toast.success('Removed'); } }} className="w-[30px] h-[30px] rounded-[7px] bg-destructive/10 text-destructive flex items-center justify-center text-[13px] hover:bg-destructive hover:text-destructive-foreground transition">🗑️</button>
                          </td>
                        </tr>
                      );
                    })}
                    {enrollments.length === 0 && <tr><td colSpan={6} className="text-center py-10 text-text3">No enrollments</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Settings */}
          {activeTab === 'settings' && (
            <div className="animate-fade-in">
              <h3 className="font-display text-lg font-bold mb-5">System Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-card border border-border rounded-lg p-5">
                  <h4 className="text-sm font-semibold text-text2 uppercase tracking-wider mb-4">Database Info</h4>
                  {[['System', 'MOOC DBMS v2.1'], ['Storage', 'LocalStorage (Zustand)'], ['Total Tables', '3'], ['Data', 'Persisted locally']].map(([l, v]) => (
                    <div key={l} className="flex justify-between py-2.5 border-b border-border/50 last:border-none text-[13px]">
                      <span className="text-text3">{l}</span><span className="font-medium">{v}</span>
                    </div>
                  ))}
                </div>
                <div className="bg-card border border-border rounded-lg p-5">
                  <h4 className="text-sm font-semibold text-text2 uppercase tracking-wider mb-4">Admin Account</h4>
                  {[['Admin ID', 'ADMIN-001'], ['Role', 'Super Admin'], ['Last Login', 'Just now'], ['Access Level', 'Full Access']].map(([l, v]) => (
                    <div key={l} className="flex justify-between py-2.5 border-b border-border/50 last:border-none text-[13px]">
                      <span className="text-text3">{l}</span><span className="font-medium">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {modalType && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[1000] flex items-center justify-center p-5" onClick={() => setModalType(null)}>
          <div className="bg-card border border-border rounded-[20px] w-full max-w-[580px] max-h-[90vh] overflow-y-auto animate-modal-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-7 py-5 border-b border-border">
              <h3 className="font-display text-xl font-bold">
                {modalType === 'course' ? (editId ? 'Edit Course' : 'Add New Course') :
                 modalType === 'student' ? (editId ? 'Edit Student' : 'Add New Student') : 'New Enrollment'}
              </h3>
              <button onClick={() => setModalType(null)} className="w-8 h-8 rounded-lg bg-surface2 text-text2 flex items-center justify-center hover:bg-destructive hover:text-destructive-foreground transition">✕</button>
            </div>
            <div className="p-7">
              {modalType === 'course' && (
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Course ID</label><input className={inputCls} value={cForm.id} onChange={e => setCForm({ ...cForm, id: e.target.value })} placeholder="e.g. CS-101" /></div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Course Name</label><input className={inputCls} value={cForm.name} onChange={e => setCForm({ ...cForm, name: e.target.value })} placeholder="e.g. Data Structures" /></div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Faculty</label><input className={inputCls} value={cForm.faculty} onChange={e => setCForm({ ...cForm, faculty: e.target.value })} /></div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Department</label><input className={inputCls} value={cForm.dept} onChange={e => setCForm({ ...cForm, dept: e.target.value })} /></div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Duration</label><input className={inputCls} value={cForm.duration} onChange={e => setCForm({ ...cForm, duration: e.target.value })} placeholder="e.g. 12 Weeks" /></div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Category</label>
                    <select className={inputCls} value={cForm.category} onChange={e => setCForm({ ...cForm, category: e.target.value })}>
                      {['Computer Science', 'Mathematics', 'Data Science', 'Engineering', 'Business', 'Humanities', 'Science'].map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Credits</label><input className={inputCls} type="number" value={cForm.credits} onChange={e => setCForm({ ...cForm, credits: +e.target.value })} /></div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Max Enrollment</label><input className={inputCls} type="number" value={cForm.maxEnroll} onChange={e => setCForm({ ...cForm, maxEnroll: +e.target.value })} /></div>
                  <div className="col-span-2"><label className="block text-[13px] font-medium text-text2 mb-1.5">Status</label>
                    <select className={inputCls} value={cForm.status} onChange={e => setCForm({ ...cForm, status: e.target.value as Course['status'] })}>
                      <option>Active</option><option>Inactive</option><option>Upcoming</option>
                    </select>
                  </div>
                  <div className="col-span-2"><label className="block text-[13px] font-medium text-text2 mb-1.5">Description</label><textarea className={inputCls} rows={3} value={cForm.description} onChange={e => setCForm({ ...cForm, description: e.target.value })} /></div>
                  <div className="col-span-2 pt-4 border-t border-border">
                    <div className="mb-2 text-sm font-semibold">Modules & Video Details</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                      <input value={newModuleTitle} onChange={e => setNewModuleTitle(e.target.value)} placeholder="Module title" className={inputCls} />
                      <input value={newModuleLink} onChange={e => setNewModuleLink(e.target.value)} placeholder="Primary video URL" className={inputCls} />
                      <input type="number" min={1} value={newModuleLectures} onChange={e => setNewModuleLectures(Number(e.target.value))} placeholder="Lectures count" className={inputCls} />
                    </div>
                    <button onClick={addModuleToCourse} className="mb-4 px-3.5 py-2 rounded-lg gradient-bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition">Add Module</button>
                    <div className="space-y-2">
                      {(cForm.modules ?? []).map((mod, idx) => (
                        <div key={idx} className="bg-surface2 p-2 rounded-lg border border-border">
                          <div className="text-[11px] text-text3">Lectures: {mod.lectures}, Questions: {mod.quizzes[0]?.questions.length || 0}</div>
                          <div className="flex gap-2 mt-2">
                             <button onClick={() => {
                               setEditingModuleIdx(idx);
                               setTempQuestions(mod.quizzes[0]?.questions || []);
                             }} className="text-primary text-xs font-bold hover:underline">Manage Quiz</button>
                             <button onClick={() => removeModuleFromCourse(idx)} className="text-destructive text-xs font-semibold">Remove</button>
                          </div>
                          <div className="text-xs mt-1">Video links:</div>
                          <ul className="list-disc list-inside text-xs text-primary">
                            {mod.videoLinks.map((link, i) => (
                              <li key={i}><a href={link} target="_blank" rel="noreferrer" className="hover:underline">{link}</a></li>
                            ))}
                          </ul>
                        </div>
                      ))}
                      {(cForm.modules ?? []).length === 0 && <div className="text-text3 text-sm">No modules added yet.</div>}
                    </div>

                    {/* Quiz Question Editor Sub-panel */}
                    {editingModuleIdx !== null && (
                      <div className="mt-6 p-5 bg-surface rounded-xl border-2 border-primary/20 animate-fade-in">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-bold text-sm text-primary">Manage Quiz: {cForm.modules[editingModuleIdx].title}</h4>
                          <button onClick={() => {
                            const updatedModules = [...cForm.modules];
                            updatedModules[editingModuleIdx].quizzes = [{
                              id: Date.now(),
                              title: `${updatedModules[editingModuleIdx].title} Quiz`,
                              questions: tempQuestions
                            }];
                            setCForm({...cForm, modules: updatedModules});
                            setEditingModuleIdx(null);
                          }} className="text-xs font-bold px-3 py-1 bg-primary text-primary-foreground rounded-lg">Save Questions</button>
                        </div>

                        <div className="space-y-3 mb-5 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                          {tempQuestions.map((q, i) => (
                            <div key={i} className="text-xs p-3 bg-card border border-border rounded-lg group relative">
                              <div className="font-bold mb-1">Q{i+1}: {q.text}</div>
                              <div className="text-text3 italic">Ans: {q.answer}</div>
                              <button onClick={() => setTempQuestions(tempQuestions.filter((_, idx) => idx !== i))} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-destructive font-bold transition">✕</button>
                            </div>
                          ))}
                          {tempQuestions.length === 0 && <div className="text-center py-4 text-text3 text-xs italic">No questions yet. Add one below.</div>}
                        </div>

                        <div className="space-y-2 border-t border-border pt-4">
                          <input value={newQText} onChange={e => setNewQText(e.target.value)} placeholder="Enter question text..." className={inputCls} />
                          <div className="grid grid-cols-2 gap-2">
                            {newQOptions.map((opt, i) => (
                              <input key={i} value={opt} onChange={e => {
                                const next = [...newQOptions];
                                next[i] = e.target.value;
                                setNewQOptions(next);
                              }} placeholder={`Option ${String.fromCharCode(65+i)}`} className={inputCls} />
                            ))}
                          </div>
                          <div className="flex gap-2">
                            <input value={newQAnswer} onChange={e => setNewQAnswer(e.target.value)} placeholder="Correct Answer (Exact string)" className={inputCls} />
                            <button onClick={() => {
                              if (!newQText || !newQAnswer) return toast.error('Question and Answer required');
                              setTempQuestions([...tempQuestions, { id: Date.now(), text: newQText, options: newQOptions, answer: newQAnswer }]);
                              setNewQText('');
                              setNewQAnswer('');
                              setNewQOptions(['', '', '', '']);
                            }} className="px-4 bg-surface2 border border-border rounded-lg text-xs font-bold hover:bg-surface3 transition whitespace-nowrap">Add Q</button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {modalType === 'student' && (
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">First Name</label><input className={inputCls} value={sForm.fname} onChange={e => setSForm({ ...sForm, fname: e.target.value })} /></div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Last Name</label><input className={inputCls} value={sForm.lname} onChange={e => setSForm({ ...sForm, lname: e.target.value })} /></div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Student ID</label><input className={inputCls} value={sForm.id} onChange={e => setSForm({ ...sForm, id: e.target.value })} /></div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Age</label><input className={inputCls} type="number" value={sForm.age} onChange={e => setSForm({ ...sForm, age: +e.target.value })} /></div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Gender</label>
                    <select className={inputCls} value={sForm.gender} onChange={e => setSForm({ ...sForm, gender: e.target.value })}><option>Male</option><option>Female</option><option>Other</option></select>
                  </div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">DOB</label><input className={inputCls} type="date" value={sForm.dob} onChange={e => setSForm({ ...sForm, dob: e.target.value })} /></div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Email</label><input className={inputCls} type="email" value={sForm.email} onChange={e => setSForm({ ...sForm, email: e.target.value })} /></div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Phone</label><input className={inputCls} value={sForm.phone} onChange={e => setSForm({ ...sForm, phone: e.target.value })} /></div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Qualification</label>
                    <select className={inputCls} value={sForm.qual} onChange={e => setSForm({ ...sForm, qual: e.target.value })}><option>Diploma</option><option>Bachelor's</option><option>Master's</option><option>PhD</option></select>
                  </div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Major</label><input className={inputCls} value={sForm.major} onChange={e => setSForm({ ...sForm, major: e.target.value })} /></div>
                  <div className="col-span-2"><label className="block text-[13px] font-medium text-text2 mb-1.5">Status</label>
                    <select className={inputCls} value={sForm.status} onChange={e => setSForm({ ...sForm, status: e.target.value as Student['status'] })}>
                      <option>Active</option><option>Inactive</option><option>Pending</option>
                    </select>
                  </div>
                </div>
              )}

              {modalType === 'enrollment' && (
                <div className="space-y-4">
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Student</label>
                    <select className={inputCls} value={eStudent} onChange={e => setEStudent(e.target.value)}>
                      {students.map(s => <option key={s.id} value={s.id}>{s.fname} {s.lname} ({s.id})</option>)}
                    </select>
                  </div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Course</label>
                    <select className={inputCls} value={eCourse} onChange={e => setECourse(e.target.value)}>
                      {courses.map(c => <option key={c.id} value={c.id}>{c.name} ({c.id})</option>)}
                    </select>
                  </div>
                  <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Status</label>
                    <select className={inputCls} value={eStatus} onChange={e => setEStatus(e.target.value)}>
                      <option>Active</option><option>Pending</option><option>Completed</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-2.5 justify-end px-7 py-5 border-t border-border">
              <button onClick={() => setModalType(null)} className="px-5 py-2.5 rounded-lg bg-surface2 border border-border text-text2 text-sm hover:border-text3 hover:text-foreground transition">Cancel</button>
              <button onClick={modalType === 'course' ? saveCourseForm : modalType === 'student' ? saveStudentForm : saveEnrollmentForm}
                className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition">
                {modalType === 'enrollment' ? 'Enroll Student' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </SidebarProvider>
  );
};

export default AdminDashboard;
