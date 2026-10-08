import { Router } from 'express';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import Project from '../models/Project.js';
import Profile from '../models/Profile.js';
import Message from '../models/Message.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { error: 'Too many attempts — wait 15 minutes.' },
});

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

router.post('/auth/login', loginLimiter, (req, res) => {
  const { password } = req.body || {};
  if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: 'ADMIN_PASSWORD is not set on the server' });
  if (!password || !safeEqual(password, process.env.ADMIN_PASSWORD)) {
    return res.status(401).json({ error: 'Wrong password' });
  }
  const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token });
});

// Everything below needs a valid admin token
router.use('/admin', requireAdmin);

const PROJECT_FIELDS = ['title', 'subtitle', 'kind', 'categories', 'summary', 'highlights', 'tech', 'github', 'live', 'image', 'featured', 'order', 'isPrivate', 'company'];
const pick = (obj) => Object.fromEntries(PROJECT_FIELDS.filter((k) => k in obj).map((k) => [k, obj[k]]));

// ---- Projects
router.get('/admin/projects', async (_req, res, next) => {
  try { res.json(await Project.find().sort({ order: 1, createdAt: -1 })); } catch (e) { next(e); }
});

router.post('/admin/projects', async (req, res, next) => {
  try { res.status(201).json(await Project.create(pick(req.body || {}))); } catch (e) { next(e); }
});

router.put('/admin/projects/:id', async (req, res, next) => {
  try {
    const p = await Project.findByIdAndUpdate(req.params.id, pick(req.body || {}), { new: true, runValidators: true });
    if (!p) return res.status(404).json({ error: 'Project not found' });
    res.json(p);
  } catch (e) { next(e); }
});

router.delete('/admin/projects/:id', async (req, res, next) => {
  try { await Project.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (e) { next(e); }
});

// ---- Profile (about, timeline, skills, services)
router.get('/admin/profile', async (_req, res, next) => {
  try {
    const doc = await Profile.findOne({ key: 'main' }).lean();
    res.json({ profile: doc?.profile ?? {}, timeline: doc?.timeline ?? [], skills: doc?.skills ?? [], services: doc?.services ?? [] });
  } catch (e) { next(e); }
});

router.put('/admin/profile', async (req, res, next) => {
  try {
    const { profile, timeline, skills, services } = req.body || {};
    const update = {};
    if (profile && typeof profile === 'object') update.profile = profile;
    if (Array.isArray(timeline)) update.timeline = timeline;
    if (Array.isArray(skills)) update.skills = skills;
    if (Array.isArray(services)) update.services = services;
    const doc = await Profile.findOneAndUpdate({ key: 'main' }, update, { new: true, upsert: true }).lean();
    res.json(doc);
  } catch (e) { next(e); }
});

// ---- Messages from the contact form
router.get('/admin/messages', async (_req, res, next) => {
  try { res.json(await Message.find().sort({ createdAt: -1 }).limit(500)); } catch (e) { next(e); }
});

router.patch('/admin/messages/:id', async (req, res, next) => {
  try {
    const m = await Message.findByIdAndUpdate(req.params.id, { read: !!req.body?.read }, { new: true });
    res.json(m);
  } catch (e) { next(e); }
});

router.delete('/admin/messages/:id', async (req, res, next) => {
  try { await Message.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (e) { next(e); }
});

router.get('/admin/stats', async (_req, res, next) => {
  try {
    const [projects, messages, unread] = await Promise.all([
      Project.countDocuments(),
      Message.countDocuments(),
      Message.countDocuments({ read: false }),
    ]);
    res.json({ projects, messages, unread });
  } catch (e) { next(e); }
});

export default router;
