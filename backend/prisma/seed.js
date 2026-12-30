import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
async function main() {
  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  await prisma.admin.upsert({
    where: { email },
    update: { passwordHash: await bcrypt.hash(password, 12) },
    create: { email, passwordHash: await bcrypt.hash(password, 12) }
  });
  await prisma.profile.upsert({
    where: { id: 'main' },
    update: {},
    create: {
      id: 'main',
      fullName: 'Nodirbek',
      role: 'Full-stack Developer',
      location: 'Tashkent, Uzbekistan',
      email: 'hello@example.com',
      phone: '',
      about: 'Men zamonaviy, tezkor va foydalanuvchiga qulay web-ilovalar yaratishga qiziqaman. Bu yerga o‘zingiz haqingizdagi qisqa va aniq ma’lumotni yozing.',
      resumeUrl: '',
      skills: ['HTML5','CSS3','Flexbox & Grid','Responsive Design','JavaScript ES6+','DOM','REST API','Node.js','Express.js','PostgreSQL','Prisma ORM','Git & GitHub'],
      experience: [
        { role: 'Junior / Intern Developer', company: 'Personal projects', period: '2024 — hozir', details: 'Amaliy loyihalar, REST API va ma’lumotlar bazasi bilan ishlash.' }
      ],
      education: [
        { school: 'Ta’lim muassasangiz', degree: 'Yo‘nalish / kurs', period: '2022 — 2026' }
      ]
    }
  });
  const count = await prisma.project.count();
  if (!count) await prisma.project.createMany({ data: [
    { title: 'Portfolio platforma', description: 'Ushbu portfolio: ko‘p tilli interfeys, mavzular, JWT admin va PostgreSQL.', techStack: ['JavaScript','Express','Prisma','PostgreSQL'], featured: true, githubUrl: 'https://github.com/' },
    { title: 'Task Manager API', description: 'Vazifalarni yaratish, tahrirlash va boshqarish uchun REST API loyihasi.', techStack: ['Node.js','Express','JWT'], featured: false, githubUrl: 'https://github.com/' },
    { title: 'Weather Dashboard', description: 'Tashqi API bilan ishlaydigan responsive ob-havo paneli.', techStack: ['HTML','CSS Grid','JavaScript','API'], featured: false, githubUrl: 'https://github.com/' }
  ]});
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
