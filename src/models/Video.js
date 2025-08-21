const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: String,
  moduleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Module',
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  file: {
    type: String,
    required: true
  },
  thumbnail: String,
  duration: {
    type: Number, // in seconds
    required: true
  },
  order: {
    type: Number,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

videoSchema.index({ moduleId: 1, order: 1 });
videoSchema.index({ courseId: 1 });
videoSchema.index({ isActive: 1 });

module.exports = mongoose.model('Video', videoSchema);
