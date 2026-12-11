const express = require('express');
const cors = require('cors');
const posts = require('./routes/posts');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/posts', posts);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
