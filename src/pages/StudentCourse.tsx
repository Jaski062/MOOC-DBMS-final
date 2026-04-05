import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore, courseEmojis, courseColors } from '@/stores/useStore';
import type { Quiz, Question } from '@/stores/useStore';
import { api } from '@/services/api';
import { Loader2, Play, CheckCircle2, ChevronRight, X, Trophy, Info, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import CertificateTemplate from '@/components/CertificateTemplate';

const QuizModal = ({ quiz, onClose }: { quiz: Quiz; onClose: (score?: number) => void }) => {
  const [curIdx, setCurIdx] = useState(0);
  const [selectedAns, setSelectedAns] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const question = quiz.questions[curIdx];

  const handleNext = () => {
    if (selectedAns === question.answer) setScore(s => s + 1);

    if (curIdx < quiz.questions.length - 1) {
      setCurIdx(curIdx + 1);
      setSelectedAns(null);
    } else {
      setShowResult(true);
    }
  };

  if (showResult) {
    const percent = Math.round((score / quiz.questions.length) * 100);
    return (
      <div className="text-center p-8 animate-modal-in">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Trophy className="w-10 h-10 text-primary" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Quiz Completed!</h2>
        <p className="text-text2 mb-6 text-lg">You scored <span className="text-primary font-bold">{score}</span> out of <span className="font-bold">{quiz.questions.length}</span> ({percent}%)</p>
        <div className="w-full bg-surface2 h-3 rounded-full overflow-hidden mb-8">
          <div className="h-full bg-primary transition-all duration-1000" style={{ width: `${percent}%` }} />
        </div>
        <button onClick={() => onClose(score)} className="w-full py-3 rounded-xl gradient-bg-primary text-primary-foreground font-bold hover:scale-[1.02] transition shadow-lg shadow-primary/20">Finish & Close</button>
      </div>
    );
  }

  return (
    <div className="p-6 animate-modal-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-primary mb-1">Question {curIdx + 1} of {quiz.questions.length}</div>
          <h3 className="text-xl font-bold">{quiz.title}</h3>
        </div>
        <button onClick={() => onClose()} className="p-2 hover:bg-surface2 rounded-lg transition"><X className="w-5 h-5" /></button>
      </div>

      <div className="mb-8">
        <p className="text-lg font-medium mb-6 leading-relaxed">{question.text}</p>
        <div className="space-y-3">
          {question.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => setSelectedAns(opt)}
              className={`w-full p-4 rounded-xl border text-left transition-all ${selectedAns === opt
                ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                : 'border-border bg-surface2 hover:border-text3'
                }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold ${selectedAns === opt ? 'bg-primary border-primary text-white' : 'border-text3 text-text3'
                  }`}>
                  {String.fromCharCode(65 + i)}
                </div>
                <span className="font-medium">{opt}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <button
        disabled={!selectedAns}
        onClick={handleNext}
        className="w-full py-4 rounded-xl gradient-bg-primary text-primary-foreground font-bold disabled:opacity-50 disabled:grayscale transition shadow-lg shadow-primary/10 flex items-center justify-center gap-2"
      >
        {curIdx === quiz.questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};

const StudentCourse = () => {
  const navigate = useNavigate();
  const { courseId } = useParams<{ courseId: string }>();
  const { currentUser, enrollments, updateEnrollmentProgress, handleCoursePayment } = useStore();
  const [course, setCourse] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [certData, setCertData] = useState<any>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const certRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currentUser) {
      navigate('/student-login');
      return;
    }

    const fetchCourse = async () => {
      if (!courseId) return;
      setIsLoading(true);
      try {
        const data = await api.courses.getById(courseId);
        if (data.error) {
          toast.error(data.error);
        } else {
          setCourse(data);
        }
      } catch (err) {
        toast.error('Failed to load course content.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourse();
  }, [currentUser, navigate, courseId]);

  if (!currentUser) return null;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-surface">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-surface">
        <div className="bg-card border border-border rounded-xl p-8 text-center max-w-md w-full shadow-xl">
          <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <X className="w-8 h-8 text-destructive" />
          </div>
          <h2 className="text-2xl font-bold mb-3 font-display">Course not found</h2>
          <p className="text-text2 mb-6">The course you requested does not exist or has been removed from our catalog.</p>
          <button onClick={() => navigate('/student-dashboard')} className="w-full py-3 rounded-xl gradient-bg-primary text-primary-foreground font-bold hover:scale-105 transition shadow-lg">Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const currentEnrollment = enrollments.find(e => Number(e.userId) === Number(currentUser.id) && e.courseId === course.id);

  const handleApplyNow = async () => {
    setIsProcessingPayment(true);
    try {
      const success = await handleCoursePayment(course.id, currentUser);
      if (success) {
        toast.success("Payment successful! Course unlocked.");
      } else {
        toast.error("Payment failed or cancelled.");
      }
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const modules = course.modules ?? [];
  const totalLectures = modules.reduce((sum: number, m: any) => sum + (m.lectures || 0), 0);
  const totalQuizzes = modules.reduce((sum: number, m: any) => sum + (m.quizzes?.length || 0), 0);

  const handleQuizComplete = (score?: number) => {
    if (score !== undefined && currentEnrollment) {
      // Simple progress increment
      const newProgress = Math.min(100, currentEnrollment.progress + 10);
      updateEnrollmentProgress(currentEnrollment.id, newProgress);
      if (newProgress === 100) {
        toast.success('Congratulations! You have completed the course! 🎓');
      } else {
        toast.success(`Quiz passed! Course progress: ${newProgress}%`);
      }
    }
    setActiveQuiz(null);
  };

  const handleDownloadCert = async () => {
    if (!currentEnrollment || !currentUser || !course) return;
    setCertData({
      studentName: `${currentUser.fname} ${currentUser.lname}`,
      courseName: course.name,
      date: String(currentEnrollment.date).split('T')[0] || new Date().toLocaleDateString(),
      certificateId: `CERT-${currentEnrollment.id}`
    });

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

  return (
    <div className="min-h-screen p-4 md:p-8 bg-background animate-fade-in selection:bg-primary/30">
      <div className="max-w-7xl mx-auto">
        <button onClick={() => navigate('/student-dashboard')} className="mb-6 flex items-center gap-2 text-sm font-medium text-text3 hover:text-primary transition-colors">
          <div className="w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center">←</div>
          Back to Dashboard
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video Player Section */}
            <div className="aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-border group relative">
              {activeVideo ? (
                <iframe
                  className="w-full h-full"
                  src={activeVideo}
                  title="Course Video"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0f172a] to-[#1e293b] text-white p-8 text-center">
                  <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-6 ring-4 ring-primary/10 animate-pulse">
                    <Play className="w-10 h-10 text-primary fill-primary" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Select a lesson to start learning</h3>
                  <p className="text-slate-400 max-w-sm">Click on any video lecture from the module list on the right to begin watching.</p>
                </div>
              )}
            </div>

            {/* Course Info */}
            <div className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider mb-3">
                    <Info className="w-3.5 h-3.5" />
                    Course Overview
                  </div>
                  <h1 className="text-3xl font-bold font-display leading-tight">{course.name}</h1>
                  <p className="text-text2 mt-4 text-lg max-w-2xl leading-relaxed">{course.description}</p>
                </div>
                <div className="flex -space-x-4">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl ring-4 ring-background transform hover:rotate-6 transition-transform duration-500" style={{ background: courseColors[course.category] || '#1e2a42' }}>
                    <span className="text-3xl">{courseEmojis[course.category] || '📚'}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Category', value: course.category },
                  { label: 'Faculty', value: course.faculty },
                  { label: 'Duration', value: course.duration },
                  { label: 'Credits', value: `${course.credits} pts` },
                ].map((stat, i) => (
                  <div key={i} className="bg-surface2 p-4 rounded-xl border border-border/50">
                    <div className="text-xs text-text3 font-bold uppercase tracking-wider mb-1">{stat.label}</div>
                    <div className="text-sm font-bold truncate">{stat.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar: Modules */}
          <div className="space-y-6">
            {/* Completion Widget */}
            {currentEnrollment?.progress === 100 && (
              <div className="bg-gradient-to-br from-indigo-600 via-primary to-blue-500 rounded-2xl p-6 text-white shadow-xl animate-in zoom-in duration-500 border-2 border-white/20 relative overflow-hidden group">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all" />
                <div className="relative z-10 text-center">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                    <Trophy className="w-8 h-8 text-yellow-300" />
                  </div>
                  <h3 className="text-lg font-bold mb-1">Course Completed!</h3>
                  <p className="text-white/80 text-xs mb-5">You've mastered the curriculum and earned your certification.</p>
                  <button
                    onClick={handleDownloadCert}
                    className="w-full py-3 bg-white text-primary rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-opacity-90 hover:scale-105 active:scale-95 transition-all shadow-md"
                  >
                    <Download size={18} />
                    Claim Certificate
                  </button>
                </div>
              </div>
            )}

            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold font-display">Course Modules</h2>
                <div className="text-xs font-bold text-text3">{modules.length} modules</div>
              </div>

              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                {modules.map((m: any, mIdx: number) => (
                  <div key={m.id} className="group border border-border rounded-xl bg-surface p-4 hover:border-primary/50 transition-all duration-300">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-surface2 border border-border flex items-center justify-center text-xs font-bold text-text2 group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors">
                        {mIdx + 1}
                      </div>
                      <h3 className="font-bold text-base">{m.title}</h3>
                    </div>

                    <div className="space-y-2">
                      {/* Video Lectures */}
                      {(m.videoLinks || []).map((link: string, vIdx: number) => (
                        <button
                          key={vIdx}
                          onClick={() => setActiveVideo(link)}
                          className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all text-sm font-medium ${activeVideo === link
                            ? 'bg-primary/10 border-primary/50 text-primary shadow-inner shadow-primary/5'
                            : 'bg-surface2 border-border/50 hover:bg-surface3 hover:border-primary/30'
                            }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-1.5 rounded-md ${activeVideo === link ? 'bg-primary text-white' : 'bg-surface3 text-text3'}`}>
                              <Play className="w-3.5 h-3.5 fill-current" />
                            </div>
                            <span>Lecture {vIdx + 1}</span>
                          </div>
                          {activeVideo === link && <div className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />}
                        </button>
                      ))}

                      {/* Quizzes */}
                      {(m.quizzes || []).map((quiz: Quiz, qIdx: number) => (
                        <button
                          key={quiz.id}
                          onClick={() => setActiveQuiz(quiz)}
                          className="w-full flex items-center justify-between p-3 rounded-lg border border-success/30 bg-success/5 text-success hover:bg-success/10 transition-all text-sm font-bold mt-2"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-1.5 rounded-md bg-success/20">
                              <Trophy className="w-3.5 h-3.5" />
                            </div>
                            <span>{quiz.title}</span>
                          </div>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Support Card */}
            <div className="bg-gradient-to-br from-primary to-indigo-700 rounded-2xl p-6 text-white shadow-xl">
              <h4 className="font-bold mb-2">Need help?</h4>
              <p className="text-primary-foreground/80 text-xs mb-4">Contact your instructor if you have questions about the material.</p>
              <button className="w-full py-2.5 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-lg text-xs font-bold transition">Send Message</button>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Overlay for Unenrolled Students */}
      {!currentEnrollment && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-background/60 backdrop-blur-xl animate-in fade-in duration-500">
           <div className="max-w-md w-full bg-card border-2 border-primary/20 rounded-[2.5rem] p-10 text-center shadow-2xl relative overflow-hidden group">
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-700" />
              <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all duration-700" />
              
              <div className="relative z-10">
                <div className="w-24 h-24 bg-gradient-to-br from-primary to-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-8 rotate-3 group-hover:rotate-6 transition-transform duration-500 shadow-xl shadow-primary/20">
                  <span className="text-4xl">💎</span>
                </div>
                
                <h2 className="text-3xl font-extrabold mb-4 font-display tracking-tight text-foreground">Unlock Premium Content</h2>
                <p className="text-text2 mb-10 text-lg leading-relaxed px-2">Get lifetime access to all lectures, quizzes, and earn an official <span className="text-primary font-bold">Certification</span> for just ₹1.</p>
                
                <div className="space-y-4">
                  <button 
                    onClick={handleApplyNow}
                    disabled={isProcessingPayment}
                    className="w-full py-5 rounded-2xl bg-gradient-to-r from-primary to-indigo-600 text-primary-foreground font-black text-xl shadow-2xl shadow-primary/30 hover:scale-[1.03] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3 group/btn"
                  >
                    {isProcessingPayment ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                      <>
                        Unlock Course Now
                        <div className="bg-white/20 px-3 py-1 rounded-lg text-sm group-hover/btn:bg-white/30 transition-colors">₹1</div>
                      </>
                    )}
                  </button>
                  
                  <button 
                    onClick={() => navigate('/student-dashboard')}
                    className="w-full py-3 text-text3 font-bold hover:text-text1 transition-colors flex items-center justify-center gap-2"
                  >
                    ← Browse Other Courses
                  </button>
                </div>
                
                <div className="mt-8 pt-8 border-t border-border/50 flex items-center justify-center gap-6 opacity-60">
                   <div className="flex flex-col items-center gap-1 group/icon">
                      <div className="w-10 h-10 rounded-full bg-surface2 flex items-center justify-center group-hover/icon:bg-primary/10 transition-colors">📽️</div>
                      <span className="text-[10px] font-bold uppercase tracking-tighter">Lectures</span>
                   </div>
                   <div className="flex flex-col items-center gap-1 group/icon">
                      <div className="w-10 h-10 rounded-full bg-surface2 flex items-center justify-center group-hover/icon:bg-primary/10 transition-colors">📝</div>
                      <span className="text-[10px] font-bold uppercase tracking-tighter">Quizzes</span>
                   </div>
                   <div className="flex flex-col items-center gap-1 group/icon">
                      <div className="w-10 h-10 rounded-full bg-surface2 flex items-center justify-center group-hover/icon:bg-primary/10 transition-colors">📜</div>
                      <span className="text-[10px] font-bold uppercase tracking-tighter">Certificate</span>
                   </div>
                </div>
              </div>
           </div>
        </div>
      )}

      {/* Quiz Modal Overlay */}
      {activeQuiz && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-card border border-border w-full max-w-xl rounded-[2rem] shadow-2xl overflow-hidden animate-modal-in">
            <QuizModal quiz={activeQuiz} onClose={handleQuizComplete} />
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

export default StudentCourse;
