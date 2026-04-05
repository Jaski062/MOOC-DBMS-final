import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const defaultCourses = [
  {
    id: 'CS-101', name: 'Data Structures & Algorithms', faculty: 'Dr. Priya Sharma', dept: 'Computer Science', duration: '12 Weeks', category: 'Computer Science', credits: 4, maxEnroll: 50, totalHours: 48, status: 'Active', description: 'Fundamental data structures and algorithms with Java.',
    modules: [
      { 
        id: 'CS-101-M1', title: 'Arrays & Linked Lists', lectures: 2, videoLinks: ['https://www.youtube.com/embed/RBSGKlAvoiM', 'https://www.youtube.com/embed/pS-G_R8V3f0'],
        quizzes: [
          { title: "M1: Arrays Assessment", questions: [
            { text: "What is the time complexity of accessing an array element by index?", options: JSON.stringify(["O(1)", "O(n)", "O(log n)", "O(n^2)"]), answer: "O(1)" },
            { text: "Which data structure dynamically resizes?", options: JSON.stringify(["Static Array", "Linked List", "Dynamic Array", "All of the above"]), answer: "Dynamic Array" }
          ]}
        ]
      },
      { 
        id: 'CS-101-M2', title: 'Stacks & Queues', lectures: 2, videoLinks: ['https://www.youtube.com/embed/nU6pSAt87mU', 'https://www.youtube.com/embed/wjI1WNcIntg'],
        quizzes: [
          { title: "M2: Stacks & Queues Quiz", questions: [
            { text: "Which principle does a Stack follow?", options: JSON.stringify(["FIFO", "LIFO", "FILO", "Random"]), answer: "LIFO" },
            { text: "Which operation removes an element from a Stack?", options: JSON.stringify(["Push", "Peek", "Pop", "Enqueue"]), answer: "Pop" }
          ]}
        ]
      },
      { id: 'CS-101-M3', title: 'Trees & Graphs', lectures: 1, videoLinks: ['https://www.youtube.com/embed/t0Cq6E7Lrt8'], quizzes: [
         { title: "M3: Tree Basics", questions: [
            { text: "In a binary search tree, what is the complexity of search?", options: JSON.stringify(["O(n)", "O(log n)", "O(1)", "O(n log n)"]), answer: "O(log n)" }
          ]}
      ] },
    ],
  },
  {
    id: 'DS-201', name: 'Machine Learning Fundamentals', faculty: 'Prof. Arjun Mehta', dept: 'Data Science', duration: '16 Weeks', category: 'Data Science', credits: 4, maxEnroll: 40, totalHours: 64, status: 'Active', description: 'Introduction to ML algorithms and practical applications.',
    modules: [
      { id: 'DS-201-M1', title: 'ML Basics', lectures: 2, videoLinks: ['https://www.youtube.com/embed/HcqpanDadyQ', 'https://www.youtube.com/embed/ukzFI9Np86o'], quizzes: [
        { title: "ML Concepts", questions: [
            { text: "What does ML stand for?", options: JSON.stringify(["Machine Logic", "Machine Learning", "Model Language", "Multi Layer"]), answer: "Machine Learning" }
        ]}
      ] },
      { id: 'DS-201-M2', title: 'Regression & Classification', lectures: 2, videoLinks: ['https://www.youtube.com/embed/Ssh71_B-5iU', 'https://www.youtube.com/embed/yiyCKKn_8N8'], quizzes: [] },
      { id: 'DS-201-M3', title: 'Model Evaluation', lectures: 1, videoLinks: ['https://www.youtube.com/embed/HDPY4oxAk6g'], quizzes: [] },
    ],
  },
  {
    id: 'DB-401', name: 'Database Management Systems', faculty: 'Dr. Anitha Reddy', dept: 'Computer Science', duration: '14 Weeks', category: 'Computer Science', credits: 4, maxEnroll: 45, totalHours: 56, status: 'Active', description: 'Relational databases, SQL, normalization.',
    modules: [
      { id: 'DB-401-M1', title: 'Relational Theory', lectures: 2, videoLinks: ['https://www.youtube.com/embed/HXV3zeQKqGY', 'https://www.youtube.com/embed/0Gbe65J034Y'], quizzes: [
        { title: "Relational Concepts", questions: [
            { text: "What is a primary key?", options: JSON.stringify(["A unique identifier", "A duplicate value", "A foreign link", "A null field"]), answer: "A unique identifier" }
        ]}
      ] },
      { id: 'DB-401-M2', title: 'SQL Querying', lectures: 2, videoLinks: ['https://www.youtube.com/embed/HXV3zeQKqGY'], quizzes: [] },
    ],
  },
];

async function main() {
  console.log('Clearing existing courses...');
  await prisma.videoLink.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.courseModule.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();

  console.log('Seeding Database with actual Rich Courses & Interactive Quizzes...');
  
  for (const courseData of defaultCourses) {
    const existing = await prisma.course.findUnique({ where: { id: courseData.id } });
    if (!existing) {
      const course = await prisma.course.create({
        data: {
          id: courseData.id,
          name: courseData.name,
          faculty: courseData.faculty,
          dept: courseData.dept,
          duration: courseData.duration,
          category: courseData.category,
          credits: courseData.credits,
          maxEnroll: courseData.maxEnroll,
          status: courseData.status,
          description: courseData.description,
          modules: {
            create: courseData.modules.map(mod => ({
              id: mod.id,
              title: mod.title,
              lectures: mod.lectures,
              videoLinks: {
                create: mod.videoLinks.map(url => ({ url }))
              },
              quizzes: {
                create: mod.quizzes.map(quiz => ({
                  title: quiz.title,
                  questions: {
                    create: quiz.questions.map(q => ({
                      text: q.text,
                      options: q.options,
                      answer: q.answer
                    }))
                  }
                }))
              }
            }))
          }
        }
      });
      console.log(`✅ Seeded Course with Quizzes: ${course.name}`);
    } else {
      console.log(`⚠️ Course already exists: ${courseData.name}`);
    }
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

