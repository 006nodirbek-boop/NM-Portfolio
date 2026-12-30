import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from './lib/prisma.js';
import { requireAuth } from './middleware/auth.js';
import nodemailer from 'nodemailer';



const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER?.trim(),
    pass: process.env.EMAIL_APP_PASSWORD?.replace(/\s/g, '')
  }
});


const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok', service: 'portfolio-api' }));
router.get('/portfolio', async (_req, res, next) => {
  try {
    const [profile, projects] = await Promise.all([
      prisma.profile.findUnique({ where: { id: 'main' } }),
      prisma.project.findMany({ orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }] })
    ]);
    res.json({ profile, projects });
  } catch (e) { next(e); }
});
router.get('/projects', async (_req, res, next) => {
  try { res.json(await prisma.project.findMany({ orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }] })); }
  catch (e) { next(e); }
});
router.get('/projects/:id', async (req, res, next) => {
  try {
    const item = await prisma.project.findUnique({ where: { id: req.params.id } });
    if (!item) return res.status(404).json({ message: 'Loyiha topilmadi.' });
    res.json(item);
  } catch (e) { next(e); }
});


router.post('/contact', async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;

    if (![name, email, subject, message].every(
      v => typeof v === 'string' && v.trim()
    )) {
      return res.status(400).json({
        message: 'Barcha maydonlarni to‘ldiring.'
      });
    }

    if (message.length > 4000) {
      return res.status(400).json({
        message: 'Xabar juda uzun.'
      });
    }

    // Xabarni PostgreSQL bazasiga saqlash
    await prisma.contactMessage.create({
      data: {
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim()
      }
    });

    // Gmail orqali sizga xabar yuborish
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.NOTIFY_EMAIL,
      replyTo: email.trim(),
      subject: `Portfolio: ${subject.trim()}`,
      text: `Yangi xabar keldi! Ism: ${name} Email: ${email} Mavzu: ${subject} Xabar: ${message}`
    });

    res.status(201).json({
      message: 'Xabaringiz muvaffaqiyatli yuborildi!'
    });

  } catch (e) {
    console.error('Email yuborishda xatolik:', e);
    next(e);
  }
});

router.post('/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const admin = await prisma.admin.findUnique({ where: { email: String(email || '') } });
    if (!admin || !(await bcrypt.compare(String(password || ''), admin.passwordHash))) {
      return res.status(401).json({ message: 'Email yoki parol noto‘g‘ri.' });
    }
    const token = jwt.sign({ sub: admin.id, email: admin.email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
    res.json({ token, admin: { email: admin.email } });
  } catch (e) { next(e); }
});
router.get('/admin/projects', requireAuth, async (_req, res, next) => {
  try { res.json(await prisma.project.findMany({ orderBy: { createdAt: 'desc' } })); } catch (e) { next(e); }
});
router.post('/admin/projects', requireAuth, async (req, res, next) => {
  try {
    const { title, description, techStack = [], imageUrl, liveUrl, githubUrl, featured = false } = req.body;
    if (!title?.trim() || !description?.trim()) return res.status(400).json({ message: 'Sarlavha va tavsif majburiy.' });
    const project = await prisma.project.create({ data: { title: title.trim(), description: description.trim(), techStack: Array.isArray(techStack) ? techStack : String(techStack).split(',').map(s => s.trim()).filter(Boolean), imageUrl: imageUrl || null, liveUrl: liveUrl || null, githubUrl: githubUrl || null, featured: Boolean(featured) } });
    res.status(201).json(project);
  } catch (e) { next(e); }
});
router.put('/admin/projects/:id', requireAuth, async (req, res, next) => {
  try {
    const { title, description, techStack = [], imageUrl, liveUrl, githubUrl, featured = false } = req.body;
    const project = await prisma.project.update({ where: { id: req.params.id }, data: { title: title?.trim(), description: description?.trim(), techStack: Array.isArray(techStack) ? techStack : String(techStack).split(',').map(s => s.trim()).filter(Boolean), imageUrl: imageUrl || null, liveUrl: liveUrl || null, githubUrl: githubUrl || null, featured: Boolean(featured) } });
    res.json(project);
  } catch (e) { next(e); }
});
router.delete('/admin/projects/:id', requireAuth, async (req, res, next) => {
  try { await prisma.project.delete({ where: { id: req.params.id } }); res.json({ message: 'Loyiha o‘chirildi.' }); }
  catch (e) { next(e); }
});
export default router;
