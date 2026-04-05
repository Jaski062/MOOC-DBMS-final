import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Prisma Setup
const prisma = new PrismaClient();

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_YourKeyIdHere',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'YourSecretKeyHere',
});

// Nodemailer Setup
const createTransporter = async () => {
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });
  } else {
    // Fallback sandbox preview for testing without credentials
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass }
    });
  }
};
const transporterPromise = createTransporter();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date() });
});

// Authentication Routes
app.post('/auth/register', async (req, res) => {
  const { email, password, name, phone, role } = req.body;

  if (!email || !password) {
    res.status(400).json({ success: false, message: 'Email and password are required.' });
    return;
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(400).json({ success: false, message: 'Email already exists.' });
      return;
    }

    if (phone) {
      const existingPhone = await prisma.user.findUnique({ where: { phone } });
      if (existingPhone) {
        res.status(400).json({ success: false, message: 'Phone number already registered with another account.' });
        return;
      }
    }

    const user = await prisma.user.create({
      data: {
        email,
        password, // Usually hashed in production via bcrypt!
        name,
        phone,
        role: role || 'STUDENT'
      }
    });

    // Send Welcome Email
    try {
      const transporter = await transporterPromise;
      if (transporter) {
        const info = await transporter.sendMail({
          from: '"MOOC DBMS Admissions" <noreply@moocdbms.com>',
          to: email,
          subject: "🚀 Welcome to MOOC DBMS!",
          html: `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 30px; border-radius: 12px; max-width: 600px; margin: auto; background: #ffffff; border: 1px solid #e1e4e8; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
              <div style="text-align: center; margin-bottom: 25px;">
                 <h1 style="color: #4F46E5; font-size: 28px; margin: 0; font-weight: 800;">MOOC DBMS</h1>
              </div>
              <h2 style="color: #111827; font-size: 20px; font-weight: 600;">Welcome aboard, ${name || 'Scholar'}! 👋</h2>
              <p style="color: #4b5563; line-height: 1.6; font-size: 15px;">We are thrilled to officially welcome you to the <strong>MOOC DBMS Platform</strong>.</p>
              <p style="color: #4b5563; line-height: 1.6; font-size: 15px;">Your foundational account has been verified and successfully provisioned. You can now login, unlock comprehensive course modules, track real-time progression, and secure certified credentials.</p>
              
              <div style="background: #f3f4f6; border-left: 4px solid #4F46E5; padding: 15px; border-radius: 4px; margin: 25px 0;">
                <p style="margin: 0; color: #374151; font-size: 14px;"><strong>Your Registered Access Email:</strong> ${email}</p>
              </div>
              
              <div style="text-align: center; margin: 35px 0;">
                 <a href="http://localhost:8080/student-login" style="background: linear-gradient(135deg, #4F46E5, #6366f1); color: white; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; display: inline-block;">Login to Dashboard</a>
              </div>
              
              <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 35px 0 20px;" />
              <p style="font-size: 12px; color: #9ca3af; text-align: center; margin: 0;">If you did not authorize this registration securely, please safely disregard this email.</p>
            </div>
          `
        });
        
        if (!process.env.SMTP_USER) {
          console.log(`📩 Sandbox Welcome Email Ready for [${email}] -> Preview: ${nodemailer.getTestMessageUrl(info)}`);
        }
      }
    } catch (err) {
      console.error("Failed to route welcome email payload:", err);
    }

    res.json({ success: true, message: 'Registration successful!', user });
  } catch (err) {
    console.error('Registration failed', err);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
});

app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ success: false, message: 'Email and password are required.' });
    return;
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    
    // Usually uses bcrypt.compareSync
    if (!user || user.password !== password) {
      res.status(401).json({ success: false, message: 'Invalid credentials.' });
      return;
    }

    res.json({ success: true, message: 'Login successful.', user });
  } catch (err) {
    console.error('Login failed', err);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// Basic CRUD for Users
app.get('/users', async (_req, res) => {
  const users = await prisma.user.findMany({
    include: { courses: true }
  });
  res.json(users);
});

// Basic CRUD for Courses
app.get('/courses', async (_req, res) => {
  try {
    console.log('Fetching courses...');
    const courses = await prisma.course.findMany({
      include: { 
        students: true,
        modules: {
          include: {
            videoLinks: true,
            quizzes: {
              include: {
                questions: true
              }
            }
          }
        }
      }
    });
    console.log(`Fetched ${courses?.length || 0} courses.`);

    // Map Prisma models to the expected nested Frontend JSON structure
    const formattedCourses = (courses || []).map(course => {
      try {
        return {
          ...course,
          modules: (course.modules || []).map(mod => ({
            ...mod,
            videoLinks: (mod.videoLinks || []).map(v => v.url),
            quizzes: (mod.quizzes || []).map(quiz => ({
              ...quiz,
              questions: (quiz.questions || []).map(q => ({
                ...q,
                options: q.options ? JSON.parse(q.options) : []
              }))
            }))
          }))
        };
      } catch (err) {
        console.error(`Error mapping course ${course?.id}:`, err);
        return null;
      }
    }).filter(c => c !== null);

    res.json(formattedCourses);
  } catch (err) {
    console.error('Failed to fetch courses:', err);
    res.status(500).json({ error: 'Internal Server Error', details: String(err) });
  }
});

app.get('/courses/:id', async (req, res) => {
  const { id } = req.params;
  const course = await prisma.course.findUnique({
    where: { id },
    include: { 
      students: true,
      modules: {
        include: {
          videoLinks: true,
          quizzes: {
            include: {
              questions: true
            }
          }
        }
      }
    }
  });

  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }

  // Flatten the VideoLink objects and parse Quiz questions
  const formattedCourse = {
    ...course,
    modules: (course.modules || []).map(mod => ({
      ...mod,
      videoLinks: (mod.videoLinks || []).map(v => v.url),
      quizzes: (mod.quizzes || []).map(quiz => ({
        ...quiz,
        questions: (quiz.questions || []).map(q => ({
          ...q,
          options: q.options ? JSON.parse(q.options) : []
        }))
      }))
    }))
  };

  res.json(formattedCourse);
});

app.post('/courses', async (req, res) => {
  const { id, name, faculty, dept, duration, category, credits, maxEnroll, status, description, modules } = req.body;

  try {
    const course = await prisma.course.create({
      data: {
        id, name, faculty, dept, duration, category, credits: Number(credits), maxEnroll: Number(maxEnroll), status, description,
        modules: {
          create: (modules || []).map((m: any) => ({
            id: m.id,
            title: m.title,
            lectures: Number(m.lectures),
            videoLinks: {
              create: m.videoLinks.map((url: string) => ({ url }))
            },
            quizzes: {
              create: m.quizzes.map((q: any) => ({
                title: q.title,
                questions: {
                  create: q.questions.map((ques: any) => ({
                    text: ques.text,
                    options: JSON.stringify(ques.options),
                    answer: ques.answer
                  }))
                }
              }))
            }
          }))
        }
      }
    });
    res.json(course);
  } catch (err) {
    console.error('Course creation failed', err);
    res.status(500).json({ error: "Failed to create course" });
  }
});

app.put('/courses/:id', async (req, res) => {
  const { id } = req.params;
  const { name, faculty, dept, duration, category, credits, maxEnroll, status, description, modules } = req.body;

  try {
    // Delete existing modules and recreate them for simplicity
    await prisma.courseModule.deleteMany({ where: { courseId: id } });

    const course = await prisma.course.update({
      where: { id },
      data: {
        name, faculty, dept, duration, category, credits: Number(credits), maxEnroll: Number(maxEnroll), status, description,
        modules: {
          create: (modules || []).map((m: any) => ({
            id: m.id,
            title: m.title,
            lectures: Number(m.lectures),
            videoLinks: {
              create: m.videoLinks.map((url: string) => ({ url }))
            },
            quizzes: {
              create: m.quizzes.map((q: any) => ({
                title: q.title,
                questions: {
                  create: q.questions.map((ques: any) => ({
                    text: ques.text,
                    options: JSON.stringify(ques.options),
                    answer: ques.answer
                  }))
                }
              }))
            }
          }))
        }
      }
    });
    res.json(course);
  } catch (err) {
    console.error('Course update failed', err);
    res.status(500).json({ error: "Failed to update course" });
  }
});

app.delete('/courses/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.course.delete({ where: { id } });
    res.json({ success: true, message: "Course deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete course" });
  }
});

// Payment & Enrollment Flow
app.post('/payments/create-order', async (req, res) => {
  const { courseId } = req.body;
  try {
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      res.status(404).json({ error: 'Course not found' });
      return;
    }

    const options = {
      amount: course.price, // Already in paise (100)
      currency: 'INR',
      receipt: `course_${courseId}_${Date.now()}`,
    };

    // MOCK MODE: If keys are default placeholders, return a fake order
    if (process.env.RAZORPAY_KEY_ID?.includes('YourKeyIdHere')) {
      console.log('--- MOCK PAYMENT MODE ACTIVE ---');
      return res.json({
        id: `mock_order_${Date.now()}`,
        amount: course.price,
        currency: 'INR',
        mock: true,
        upi_id: process.env.PERSONAL_UPI_ID || "your.name@upi"
      });
    }

    const order = await razorpay.orders.create(options);
    res.json({ ...order, key_id: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    console.error('Razorpay order creation failed', err);
    res.status(500).json({ error: 'Failed to create payment order' });
  }
});

app.post('/payments/verify-payment', async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, userId, courseId } = req.body;

  // MOCK MODE VERIFICATION
  if (razorpay_order_id?.startsWith('mock_order_')) {
    console.log('--- VERIFYING MOCK PAYMENT ---');
    try {
      const enrollment = await prisma.enrollment.create({
        data: {
          userId: Number(userId),
          courseId,
          progress: 0,
          status: 'Active',
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: 'mock_payment_id',
          razorpaySignature: 'mock_signature',
        }
      });
      return res.json({ success: true, message: "Mock Payment verified", enrollment });
    } catch (e) {
      console.error('Mock enrollment failed', e);
      return res.status(500).json({ error: "Mock enrollment failed" });
    }
  }

  const sign = razorpay_order_id + "|" + razorpay_payment_id;
  const expectedSign = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || 'YourSecretKeyHere')
    .update(sign.toString())
    .digest("hex");

  if (razorpay_signature === expectedSign) {
    // Payment verified, create enrollment
    try {
      const enrollment = await prisma.enrollment.create({
        data: {
          userId: Number(userId),
          courseId,
          progress: 0,
          status: 'Active',
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
        }
      });
      res.json({ success: true, message: "Payment verified and enrollment completed", enrollment });
    } catch (err) {
      console.error('Enrollment creation failed after payment', err);
      res.status(500).json({ error: "Payment verified but enrollment failed. Contact support." });
    }
  } else {
    res.status(400).json({ success: false, message: "Invalid payment signature" });
  }
});

// Enrollment Routes
app.get('/enrollments', async (_req, res) => {
  const enrollments = await prisma.enrollment.findMany();
  res.json(enrollments);
});

app.post('/enrollments', async (req, res) => {
  const { userId, courseId } = req.body;
  try {
    const enrollment = await prisma.enrollment.create({
      data: {
        userId: Number(userId),
        courseId,
        progress: 0,
        status: 'Active'
      }
    });
    res.json(enrollment);
  } catch (err) {
    console.error('Enrollment failed', err);
    res.status(500).json({ error: "Failed to enroll" });
  }
});

app.put('/enrollments/:id', async (req, res) => {
  const { id } = req.params;
  const { progress, status } = req.body;
  try {
    const enrollment = await prisma.enrollment.update({
      where: { id: Number(id) },
      data: {
        progress: Number(progress),
        status: progress >= 100 ? 'Completed' : (status || 'Active')
      }
    });
    res.json(enrollment);
  } catch (err) {
    console.error('Enrollment update failed', err);
    res.status(500).json({ error: "Failed to update enrollment" });
  }
});

app.delete('/enrollments/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const deleted = await prisma.enrollment.delete({
      where: { id: Number(id) }
    });
    res.json({ success: true, deleted });
  } catch (err) {
    console.error('Enrollment deletion failed', err);
    res.status(500).json({ error: "Failed to delete enrollment" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

