const mongoose = require('mongoose');

const CATEGORIES = ['groceries', 'tools', 'tutoring', 'transport', 'repairs', 'pets', 'other'];

const postSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['request', 'offer'], required: [true, 'Choose request or offer'] },
    category: { type: String, enum: CATEGORIES, default: 'other' },
    title: { type: String, required: [true, 'Title is required'], trim: true, minlength: [3, 'Title needs at least 3 characters'], maxlength: 80 },
    description: { type: String, required: [true, 'Description is required'], trim: true, minlength: [10, 'Description needs at least 10 characters'], maxlength: 500 },
    neighbourhood: { type: String, required: [true, 'Neighbourhood is required'], trim: true, maxlength: 60 },
    author: { type: String, required: [true, 'Your name is required'], trim: true, maxlength: 40 },
    contact: {
      type: String, required: [true, 'Contact is required'], trim: true, maxlength: 80,
      match: [/^([^\s@]+@[^\s@]+\.[^\s@]+|\+?[0-9][0-9\s-]{6,14})$/, 'Contact must be an email or phone number']
    },
    status: { type: String, enum: ['open', 'in_progress', 'done'], default: 'open' },
    helpers: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

postSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Post', postSchema);
module.exports.CATEGORIES = CATEGORIES;
