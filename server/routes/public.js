import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import Project from '../models/Project.js';
import Profile from '../models/Profile.js';
import Message from '../models/Message.js';

const router = Router();

// Everything the public site needs in one request
router.get('/content', async (_req, res, next) => {
  try {
    const [doc, projects] = await Promise.all([
      Profile.findOne({ key: 'main' }).lean(),
      Project.find().sort({ order: 1, createdAt: -1 }).lean(),
    ]);
    res.set('Cache-Control', 'public, max-age=60');
    res.json({
      profile: doc?.profile ?? {},
      timeline: doc?.timeline ?? [],
      skills: doc?.skills ?? [],
      services: doc?.services ?? [],
      projects,
    });
  } catch (err) {
    next(err);
  }
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many messages — please try again in an hour.' },
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/messages', contactLimiter, async (req, res, next) => {
  try {
    const { name, email, subject = '', body, website } = req.body || {};
    // "website" is a hidden honeypot field — bots fill it, humans don't
    if (website) return res.status(201).json({ ok: true });

    const errors = {};
    if (!name || String(name).trim().length < 2) errors.name = 'Please enter your name';
    if (!email || !EMAIL_RE.test(String(email))) errors.email = 'Please enter a valid email';
    if (!body || String(body).trim().length < 10) errors.body = 'Message should be at least 10 characters';
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Please check the form', fields: errors });

    await Message.create({
      name: String(name).slice(0, 100),
      email: String(email).slice(0, 200),
      subject: String(subject).slice(0, 200),
      body: String(body).slice(0, 5000),
    });
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
