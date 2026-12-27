import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    company: { type: String, required: true, trim: true, maxlength: 100 },
    location: { type: String, required: true, trim: true, maxlength: 100 },
    category: {
      type: String,
      required: true,
      enum: ['Design', 'Engineering', 'Marketing', 'Product', 'Operations'],
    },
    workType: { type: String, required: true, enum: ['Remote', 'Hybrid', 'On-site'] },
    employmentType: {
      type: String,
      required: true,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship'],
    },
    salary: { type: String, trim: true, maxlength: 80, default: '' },
    applyUrl: { type: String, required: true, trim: true, maxlength: 500 },
    description: { type: String, trim: true, maxlength: 3000, default: '' },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.model('Job', jobSchema);
