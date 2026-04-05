import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/services/api';

export interface Question {
  id: number;
  text: string;
  options: string[];
  answer: string;
}

export interface Quiz {
  id: number;
  title: string;
  questions: Question[];
}

export interface CourseModule {
  id: string;
  title: string;
  lectures: number;
  quizzes: Quiz[];
  videoLinks: string[];
}

export interface Course {
  id: string;
  name: string;
  faculty: string;
  dept: string;
  duration: string;
  category: string;
  credits: number;
  maxEnroll: number;
  enrolled: number;
  status: 'Active' | 'Inactive' | 'Upcoming';
  description: string;
  modules: CourseModule[];
}

export interface Student {
  id: string;
  fname: string;
  lname: string;
  age: number;
  gender: string;
  dob: string;
  nationality: string;
  qual: string;
  major: string;
  email: string;
  password: string;
  phone: string;
  emerg: string;
  address: string;
  city: string;
  state: string;
  status: 'Active' | 'Inactive' | 'Pending';
}

export interface Enrollment {
  id: string | number;
  userId: string | number;
  courseId: string;
  date: string;
  progress: number;
  status: 'Active' | 'Pending' | 'Completed';
}

interface AppState {
  courses: Course[];
  students: Student[];
  enrollments: Enrollment[];
  currentUser: Student | null;
  isAdmin: boolean;
  isLoading: boolean;

  fetchData: () => Promise<void>;

  // Auth
  loginStudent: (email: string, password: string) => Promise<Student | null>;
  loginAdmin: (id: string, pw: string) => boolean;
  registerStudent: (student: Student, courseIds: string[]) => Promise<void>;
  logout: () => void;

  // Student CRUD
  addStudent: (student: Student) => boolean;
  updateStudent: (id: string, student: Partial<Student>) => void;
  deleteStudent: (id: string) => void;

  // Course CRUD
  addCourse: (course: Course) => Promise<boolean>;
  updateCourse: (id: string, course: Partial<Course>) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;

  // Enrollment CRUD
  addEnrollment: (userId: string | number, courseId: string, status?: string) => Promise<boolean>;
  deleteEnrollment: (id: string | number) => Promise<void>;
  updateEnrollmentProgress: (id: string | number, progress: number) => Promise<void>;
  handleCoursePayment: (courseId: string, student: Student) => Promise<boolean>;

  // Helpers
  getStudentEnrollments: (userId: string | number) => Enrollment[];
  getCourseById: (id: string) => Course | undefined;
}

const defaultCourses: Course[] = [
  {
    id: 'CS-101', name: 'Data Structures & Algorithms', faculty: 'Dr. Priya Sharma', dept: 'Computer Science', duration: '12 Weeks', category: 'Computer Science', credits: 4, maxEnroll: 50, enrolled: 32, status: 'Active', description: 'Fundamental data structures and algorithms with Java.',
    modules: [
      { id: 'CS-101-M1', title: 'Arrays & Linked Lists', lectures: 2, quizzes: [], videoLinks: ['https://www.youtube.com/embed/RBSGKlAvoiM', 'https://www.youtube.com/embed/pS-G_R8V3f0'] },
      { id: 'CS-101-M2', title: 'Stacks & Queues', lectures: 2, quizzes: [], videoLinks: ['https://www.youtube.com/embed/nU6pSAt87mU', 'https://www.youtube.com/embed/wjI1WNcIntg'] },
      { id: 'CS-101-M3', title: 'Trees & Graphs', lectures: 1, quizzes: [], videoLinks: ['https://www.youtube.com/embed/t0Cq6E7Lrt8'] },
    ],
  },
  {
    id: 'DS-201', name: 'Machine Learning Fundamentals', faculty: 'Prof. Arjun Mehta', dept: 'Data Science', duration: '16 Weeks', category: 'Data Science', credits: 4, maxEnroll: 40, enrolled: 28, status: 'Active', description: 'Introduction to ML algorithms and practical applications.',
    modules: [
      { id: 'DS-201-M1', title: 'ML Basics', lectures: 2, quizzes: [], videoLinks: ['https://www.youtube.com/embed/HcqpanDadyQ', 'https://www.youtube.com/embed/ukzFI9Np86o'] },
      { id: 'DS-201-M2', title: 'Regression & Classification', lectures: 2, quizzes: [], videoLinks: ['https://www.youtube.com/embed/Ssh71_B-5iU', 'https://www.youtube.com/embed/yiyCKKn_8N8'] },
      { id: 'DS-201-M3', title: 'Model Evaluation', lectures: 1, quizzes: [], videoLinks: ['https://www.youtube.com/embed/ukzFI9Np86o'] },
    ],
  },
  {
    id: 'DB-401', name: 'Database Management Systems', faculty: 'Dr. Anitha Reddy', dept: 'Computer Science', duration: '14 Weeks', category: 'Computer Science', credits: 4, maxEnroll: 45, enrolled: 38, status: 'Active', description: 'Relational databases, SQL, normalization.',
    modules: [
      { id: 'DB-401-M1', title: 'Relational Theory', lectures: 2, quizzes: [], videoLinks: ['https://www.youtube.com/embed/HXV3zeQKqGY', 'https://www.youtube.com/embed/0Gbe65J034Y'] },
      { id: 'DB-401-M2', title: 'SQL Querying', lectures: 2, quizzes: [], videoLinks: ['https://www.youtube.com/embed/HXV3zeQKqGY'] },
      { id: 'DB-401-M3', title: 'Normalization', lectures: 1, quizzes: [], videoLinks: ['https://www.youtube.com/embed/wR0jg0eQsbc'] },
    ],
  },
];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      courses: defaultCourses,
      students: [],
      enrollments: [],
      currentUser: null,
      isAdmin: false,
      isLoading: false,

      fetchData: async () => {
        set({ isLoading: true });
        try {
          const courses = await api.courses.getAll();
          const enrollments = await api.enrollments.getAll();
          set({
            courses: Array.isArray(courses) ? courses : defaultCourses,
            enrollments: Array.isArray(enrollments) ? enrollments : []
          });
        } catch (err) {
          console.error('Fetch failed', err);
        } finally {
          set({ isLoading: false });
        }
      },

      loginStudent: async (email, password) => {
        try {
          const res = await api.auth.login({ email, password });
          if (res.success && res.user) {
            // Map User to Student (partial mapping)
            const student: Student = {
              id: res.user.id.toString(),
              fname: res.user.name.split(' ')[0] || '',
              lname: res.user.name.split(' ').slice(1).join(' ') || '',
              age: 20, // Backend doesn't have it, default to 20
              gender: 'Other', dob: '2004-01-01', nationality: 'India', qual: "Bachelor's", major: 'CS',
              email: res.user.email, password: password, phone: res.user.phone || '',
              emerg: '', address: '', city: '', state: '', status: 'Active'
            };
            set({ currentUser: student, isAdmin: false });
            return student;
          }
          return null;
        } catch (err) {
          console.error('Login failed', err);
          return null;
        }
      },

      loginAdmin: (id, pw) => {
        if (id === 'ADMIN-001' && pw === 'admin123') {
          set({ isAdmin: true, currentUser: null });
          return true;
        }
        return false;
      },

      registerStudent: async (student, courseIds) => {
        // Persist enrollments to DB using the actual numeric userId
        for (const cid of courseIds) {
          await api.enrollments.create(Number(student.id), cid);
        }
        // Sync local enrollment state
        const enrolls = await api.enrollments.getAll();
        set({ enrollments: Array.isArray(enrolls) ? enrolls : [] });
      },

      logout: () => set({ currentUser: null, isAdmin: false }),

      addCourse: async (course) => {
        const result = await api.courses.add(course);
        if (result.id) {
          const all = await api.courses.getAll();
          set({ courses: all });
          return true;
        }
        return false;
      },

      updateCourse: async (id, updates) => {
        const result = await api.courses.update(id, updates);
        if (result.id) {
          const all = await api.courses.getAll();
          set({ courses: all });
        }
      },

      deleteCourse: async (id) => {
        const result = await api.courses.delete(id);
        if (result.success) {
          set(state => ({
            courses: state.courses.filter(c => c.id !== id),
            enrollments: state.enrollments.filter(e => e.courseId !== id),
          }));
        }
      },

      addEnrollment: async (userId, courseId, status = 'Active') => {
        const result = await api.enrollments.create(Number(userId), courseId);
        if (result.id) {
          const enrolls = await api.enrollments.getAll();
          set({ enrollments: Array.isArray(enrolls) ? enrolls : [] });
          return true;
        }
        return false;
      },

      addStudent: (student) => {
        if (get().students.find(s => s.id === student.id)) return false;
        set(state => ({ students: [...state.students, student] }));
        return true;
      },

      updateStudent: (id, updates) => {
        set(state => ({
          students: state.students.map(s => s.id === id ? { ...s, ...updates } : s),
        }));
      },

      deleteStudent: (id) => {
        set(state => ({
          students: state.students.filter(s => s.id !== id),
          enrollments: state.enrollments.filter(e => Number(e.userId) === Number(id)),
        }));
      },

      deleteEnrollment: async (id) => {
        try {
          await api.enrollments.delete(id);
          const enrolls = await api.enrollments.getAll();
          set({ enrollments: Array.isArray(enrolls) ? enrolls : [] });
        } catch (err) {
          console.error('Failed to unenroll', err);
        }
      },

      updateEnrollmentProgress: async (id, progress) => {
        await api.enrollments.update(id, { progress });
        // Refresh enrollments from server to keep sync
        const enrolls = await api.enrollments.getAll();
        set({ enrollments: Array.isArray(enrolls) ? enrolls : [] });
      },

      handleCoursePayment: async (courseId, student) => {
        try {
          // 1. Create Order on Backend
          const order = await api.payments.createOrder(courseId);
          if (!order || !order.id) {
            console.error("Order creation failed");
            return false;
          }

          // Bypass Razorpay completely if it's a mock order, but show a mock UI for demonstration
          if (order.mock) {
            return new Promise((resolve) => {
              const overlay = document.createElement('div');
              overlay.className = "fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300";
              const upiId = order.upi_id || "test@upi";
              const amountInRupees = order.amount / 100;
              const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=${encodeURIComponent(upiId)}%26pn=Direct%20Course%20Enrollment%26am=${amountInRupees}%26cu=INR`;

              overlay.innerHTML = `
                <div class="bg-card w-full max-w-sm rounded-[1.5rem] overflow-hidden shadow-2xl border border-border animate-in zoom-in-95 duration-300">
                  <div class="bg-[#1e2a42] p-4 text-center">
                    <div class="text-white font-bold text-lg tracking-wide uppercase flex items-center justify-center gap-2">
                       <span class="p-1 bg-white rounded text-[#1e2a42] text-xs">📱</span> UPI Direct Pay
                    </div>
                  </div>
                  <div class="p-6 text-center">
                    <div class="text-xs text-text3 font-bold uppercase mb-1">Total Payable</div>
                    <div class="text-3xl font-display font-black mb-1 text-foreground">₹${amountInRupees}</div>
                    <div class="text-xs font-semibold text-text3 mb-5">Pay to: <span class="text-primary">${upiId}</span></div>
                    
                    <div class="bg-white p-3 rounded-2xl mx-auto w-fit mb-5 shadow-inner">
                      <img src="${qrUrl}" alt="UPI QR Code" class="w-40 h-40 rounded-xl" />
                    </div>

                    <div class="text-[11px] text-text2 mb-6 font-bold uppercase tracking-widest text-[#10b981]">Scan with PhonePe, GPay, or Paytm</div>
                    
                    <div class="text-left mb-6">
                       <label class="text-[11px] font-bold text-text3 uppercase mb-1.5 block">Enter 12-Digit UTR / Ref No.</label>
                       <input id="upi-utr-input" type="text" placeholder="e.g. 301294829102" class="w-full bg-surface2 border border-border rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:border-primary transition duration-300" />
                    </div>

                    <button id="mock-pay-btn" class="w-full py-3.5 rounded-xl gradient-bg-primary text-primary-foreground font-bold hover:scale-[1.02] transition-transform flex items-center justify-center gap-2 shadow-lg shadow-primary/20">
                      Verify Payment
                    </button>
                    <button id="mock-cancel-btn" class="w-full py-3 mt-2 text-text3 text-sm font-semibold hover:text-foreground transition-colors">
                      Cancel Transaction
                    </button>
                  </div>
                </div>
              `;
              document.body.appendChild(overlay);

              document.getElementById('mock-pay-btn')?.addEventListener('click', async () => {
                const utrInput = (document.getElementById('upi-utr-input') as HTMLInputElement).value;
                const btn = document.getElementById('mock-pay-btn')!;
                
                if (utrInput.length < 1) {
                  btn.innerHTML = 'Enter UTR First!';
                  btn.classList.add('bg-warning');
                  setTimeout(() => { btn.innerHTML = 'Verify Payment'; btn.classList.remove('bg-warning'); }, 2000);
                  return;
                }

                btn.innerHTML = '<span class="animate-pulse">Verifying UTR...</span>';
                btn.classList.add('opacity-70', 'pointer-events-none');
                
                // Simulate network delay
                await new Promise(r => setTimeout(r, 1500));
                
                const verifyRes = await api.payments.verifyPayment({
                  razorpay_order_id: order.id,
                  razorpay_payment_id: "upi_tx_" + utrInput + "_" + Date.now(),
                  razorpay_signature: "upi_direct_auth",
                  userId: student.id,
                  courseId: courseId,
                });

                if (verifyRes.success) {
                  const enrolls = await api.enrollments.getAll();
                  set({ enrollments: Array.isArray(enrolls) ? enrolls : [] });
                  document.body.removeChild(overlay);
                  resolve(true);
                } else {
                  btn.innerHTML = 'Authentication Failed';
                  btn.classList.replace('bg-primary', 'bg-destructive');
                  setTimeout(() => { document.body.removeChild(overlay); resolve(false); }, 1500);
                }
              });

              document.getElementById('mock-cancel-btn')?.addEventListener('click', () => {
                document.body.removeChild(overlay);
                resolve(false);
              });
            });
          }

          return new Promise((resolve) => {
            const options = {
              key: order.key_id || "rzp_test_YourKeyIdHere", // Use dynamically fetched key
              amount: order.amount,
              currency: order.currency,
              name: "MOOC DBMS Platform",
              description: `Payment for Course ${courseId}`,
              order_id: order.id,
              handler: async (response: any) => {
                // 2. Verify Payment on Backend
                const verifyRes = await api.payments.verifyPayment({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  userId: student.id,
                  courseId: courseId,
                });

                if (verifyRes.success) {
                  // Refresh enrollments
                  const enrolls = await api.enrollments.getAll();
                  set({ enrollments: Array.isArray(enrolls) ? enrolls : [] });
                  resolve(true);
                } else {
                  console.error("Payment verification failed");
                  resolve(false);
                }
              },
              prefill: {
                name: `${student.fname} ${student.lname}`,
                email: student.email,
                contact: student.phone || "",
              },
              theme: {
                color: "#6366f1",
              },
              modal: {
                ondismiss: () => resolve(false),
              },
            };

            const rzp = new (window as any).Razorpay(options);
            rzp.open();
          });
        } catch (err) {
          console.error("Payment flow error", err);
          return false;
        }
      },

      getStudentEnrollments: (userId) => {
        const uid = Number(userId);
        return get().enrollments.filter(e => Number(e.userId) === uid);
      },

      getCourseById: (id) => get().courses.find(c => c.id === id),
    }),
    { name: 'mooc-dbms-store-v2' } // Bump version to clear stale localStorage
  )
);

export const courseColors: Record<string, string> = {
  'Computer Science': 'linear-gradient(135deg, #1e3a5f, #0f2744)',
  'Data Science': 'linear-gradient(135deg, #1a3a2a, #0f2a1a)',
  'Mathematics': 'linear-gradient(135deg, #2a1a3a, #1a0f2a)',
  'Engineering': 'linear-gradient(135deg, #3a2a1a, #2a1a0f)',
  'Business': 'linear-gradient(135deg, #1a2a3a, #0f1a2a)',
  'Humanities': 'linear-gradient(135deg, #2a1a2a, #1a0f1a)',
  'Science': 'linear-gradient(135deg, #1a3a3a, #0f2a2a)',
};

export const courseEmojis: Record<string, string> = {
  'Computer Science': '💻',
  'Data Science': '📊',
  'Mathematics': '📐',
  'Engineering': '⚙️',
  'Business': '💼',
  'Humanities': '📖',
  'Science': '🔬',
};
