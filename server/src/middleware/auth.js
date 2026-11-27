import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key-ai-study-planner-2026';

export const DEFAULT_USER = {
  id: 1,
  name: 'Demo Student',
  email: 'student@studymind.ai'
};

export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  
  // Zero-barrier fallback: if no token or demo token, seamlessly grant demo student access
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = DEFAULT_USER;
    return next();
  }

  const token = authHeader.split(' ')[1];
  if (token === 'demo-guest-token' || token === 'guest' || !token) {
    req.user = DEFAULT_USER;
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    // If token expired or invalid, fall back to demo session instead of blocking the user
    req.user = DEFAULT_USER;
    next();
  }
}

export function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '30d' });
}
