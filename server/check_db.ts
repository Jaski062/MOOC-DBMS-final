import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const count = await p.course.count();
const courses = await p.course.findMany({ select: { id: true, name: true } });
console.log('Course count:', count);
console.log('Courses:', JSON.stringify(courses, null, 2));
await p.$disconnect();
