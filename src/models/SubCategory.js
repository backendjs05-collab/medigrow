const mongoose = require('mongoose');

const subCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: String,
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SuperAdmin',
    required: true
  }
}, {
  timestamps: true
});

subCategorySchema.index({ name: 1, categoryId: 1 });
subCategorySchema.index({ categoryId: 1 });
subCategorySchema.index({ isActive: 1 });

module.exports = mongoose.model('SubCategory', subCategorySchema);
