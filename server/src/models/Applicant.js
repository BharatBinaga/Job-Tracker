import mongoose from 'mongoose';

const applicantSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, index: true },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    resumeUrl: { type: String, trim: true, maxlength: 500, default: '' },
    coverLetter: { type: String, trim: true, maxlength: 3000, default: '' },
    status: { type: String, enum: ['Received', 'Reviewing', 'Accepted', 'Declined'], default: 'Received' },
  },
  { timestamps: true, collection: 'applicants' },
);

export default mongoose.model('Applicant', applicantSchema);
