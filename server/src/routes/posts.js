const router = require('express').Router();
const Post = require('../models/Post');

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const FIELDS = ['type', 'category', 'title', 'description', 'neighbourhood', 'author', 'contact'];
const pick = (body) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

// GET /api/posts?type=&category=&status=&q=&page=&limit=
router.get('/', wrap(async (req, res) => {
  const { type, category, status, q } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 12, 1), 50);
  const filter = {};
  if (type) filter.type = String(type);
  if (category) filter.category = String(category);
  if (status) filter.status = String(status);
  if (q) filter.$or = ['title', 'description', 'neighbourhood'].map((f) => ({ [f]: new RegExp(escapeRegex(String(q)), 'i') }));
  const [items, total] = await Promise.all([
    Post.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Post.countDocuments(filter)
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) });
}));

router.get('/:id', wrap(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json(post);
}));

router.post('/', wrap(async (req, res) => {
  const post = await Post.create(pick(req.body));
  res.status(201).json(post);
}));

router.put('/:id', wrap(async (req, res) => {
  const post = await Post.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json(post);
}));

// PATCH /api/posts/:id/status  { status }
router.patch('/:id/status', wrap(async (req, res) => {
  const post = await Post.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json(post);
}));

// POST /api/posts/:id/help  - "I can help" counter
router.post('/:id/help', wrap(async (req, res) => {
  const post = await Post.findByIdAndUpdate(req.params.id, { $inc: { helpers: 1 } }, { new: true });
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json(post);
}));

router.delete('/:id', wrap(async (req, res) => {
  const post = await Post.findByIdAndDelete(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.status(204).end();
}));

module.exports = router;
