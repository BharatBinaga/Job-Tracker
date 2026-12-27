import './config.js';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Applicant from './models/Applicant.js';
import Job from './models/Job.js';
import User from './models/User.js';
import requireUser, { optionalUser } from './middleware/requireUser.js';

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.post('/api/auth/register', async (request, response, next) => {
  try {
    const { name, email, password } = request.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (typeof name !== 'string' || !name.trim() || !normalizedEmail || typeof password !== 'string') {
      return response.status(400).json({ message: 'Please enter your name, email, and password.' });
    }
    if (name.trim().length > 100 || normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return response.status(400).json({ message: 'Please enter a valid name and email address.' });
    }
    if (password.length < 8 || password.length > 72) {
      return response.status(400).json({ message: 'Your password must be between 8 and 72 characters.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash });
    const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET, { subject: user.id, expiresIn: '7d' });
    response.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    if (error.code === 11000) return response.status(409).json({ message: 'An account with this email already exists.' });
    if (error.name === 'ValidationError') return response.status(400).json({ message: 'Please check your account details and try again.' });
    next(error);
  }
});

app.post('/api/auth/login', async (request, response, next) => {
  try {
    const { email, password } = request.body;
    if (typeof email !== 'string' || typeof password !== 'string') {
      return response.status(400).json({ message: 'Please enter your email and password.' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return response.status(401).json({ message: 'The email or password is incorrect.' });
    }

    const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET, { subject: user.id, expiresIn: '7d' });
    response.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    next(error);
  }
});

app.get('/api/applicants/me', requireUser, async (request, response, next) => {
  try {
    const applications = await Applicant.find({
      $or: [{ user: request.user.id }, { email: request.user.email }],
    })
      .populate('job', 'title company location workType employmentType salary')
      .sort({ createdAt: -1 })
      .lean();
    response.json({ applications });
  } catch (error) {
    next(error);
  }
});

app.get('/api/jobs', async (request, response, next) => {
  try {
    const { q, company, companyExact, location, category, workType, sort } = request.query;
    const filter = {};

    if (q) {
      const escapedQuery = String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const queryRegex = new RegExp(escapedQuery, 'i');
      filter.$or = [{ title: queryRegex }, { company: queryRegex }, { description: queryRegex }];
    }
    if (company) {
      const escapedCompany = String(company).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.company = new RegExp(escapedCompany, 'i');
    }
    if (companyExact) {
      const escapedCompany = String(companyExact).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.company = new RegExp(`^${escapedCompany}$`, 'i');
    }
    if (location) {
      const escapedLocation = String(location).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.location = new RegExp(escapedLocation, 'i');
    }
    if (category && category !== 'All roles') filter.category = category;
    if (workType && workType !== 'Any arrangement') filter.workType = workType;

    const jobs = await Job.find(filter)
      .sort({ createdAt: sort === 'oldest' ? 1 : -1 })
      .limit(100)
      .lean();
    response.json({ jobs });
  } catch (error) {
    next(error);
  }
});

app.get('/api/companies', async (_request, response, next) => {
  try {
    const companies = await Job.aggregate([
      { $group: { _id: '$company', jobCount: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, name: '$_id', jobCount: 1 } },
    ]);
    response.json({ companies });
  } catch (error) {
    next(error);
  }
});

app.post('/api/jobs', async (request, response, next) => {
  try {
    const { title, company, location, category, workType, employmentType, salary, applyUrl, description } = request.body;
    if (!title || !company || !location || !category || !workType || !employmentType || !applyUrl) {
      return response.status(400).json({ message: 'Please complete all required fields.' });
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(applyUrl);
    } catch {
      return response.status(400).json({ message: 'Please enter a valid application URL.' });
    }
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return response.status(400).json({ message: 'Application links must use http or https.' });
    }

    const job = await Job.create({
      title, company, location, category, workType, employmentType,
      salary: salary || '', applyUrl, description: description || '',
    });
    response.status(201).json({ job });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return response.status(400).json({ message: 'Please check the job details and try again.' });
    }
    next(error);
  }
});

app.post('/api/jobs/:jobId/applicants', optionalUser, async (request, response, next) => {
  try {
    const { jobId } = request.params;
    const { fullName, email, phone, resumeUrl, coverLetter } = request.body;

    if (!mongoose.isValidObjectId(jobId)) {
      return response.status(404).json({ message: 'This job could not be found.' });
    }
    if (!fullName?.trim() || !email?.trim()) {
      return response.status(400).json({ message: 'Please enter your name and email address.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return response.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (resumeUrl) {
      let parsedUrl;
      try {
        parsedUrl = new URL(resumeUrl);
      } catch {
        return response.status(400).json({ message: 'Please enter a valid resume link.' });
      }
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        return response.status(400).json({ message: 'Resume links must use http or https.' });
      }
    }

    const job = await Job.findById(jobId).select('_id').lean();
    if (!job) return response.status(404).json({ message: 'This job is no longer available.' });

    const applicant = await Applicant.create({
      job: job._id,
      ...(request.user ? { user: request.user.id } : {}),
      fullName,
      email,
      phone: phone || '',
      resumeUrl: resumeUrl || '',
      coverLetter: coverLetter || '',
    });
    response.status(201).json({
      message: 'Your application has been received.',
      applicantId: applicant._id,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return response.status(400).json({ message: 'Please check your application details and try again.' });
    }
    next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ message: 'Something went wrong while handling your request.' });
});

const start = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required. Add it to server/.env before starting the API.');
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set to a random value of at least 32 characters in server/.env.');
  }
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, () => {
    console.log(`Northstar API listening on http://localhost:${port}`);
  });
};

start().catch((error) => {
  console.error('Unable to start the Northstar API:', error.message);
  process.exitCode = 1;
});
