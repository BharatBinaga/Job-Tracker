import jwt from 'jsonwebtoken';

const readUser = (token) => {
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  if (typeof payload !== 'object' || typeof payload.sub !== 'string' || typeof payload.email !== 'string') {
    throw new Error('Invalid session payload');
  }
  return { id: payload.sub, email: payload.email };
};

export const optionalUser = (request, response, next) => {
  const token = request.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return next();
  try {
    request.user = readUser(token);
    next();
  } catch {
    response.status(401).json({ message: 'Your session has expired. Please sign in again.' });
  }
};

const requireUser = (request, response, next) => {
  if (!request.get('authorization')) {
    return response.status(401).json({ message: 'Please sign in to view your profile.' });
  }
  optionalUser(request, response, () => {
    if (!request.user) return response.status(401).json({ message: 'Please sign in to view your profile.' });
    next();
  });
};

export default requireUser;
