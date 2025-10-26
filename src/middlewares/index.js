import cors from 'cors';
import morgan from 'morgan';

// CORS Configuration
export const corsOptions = {
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200
};

export const corsMiddleware = cors(corsOptions);

// Logging Middleware
export const loggingMiddleware = morgan('combined');

// Request ID Middleware
export const requestIdMiddleware = (req, res, next) => {
  req.requestId = Math.random().toString(36).substr(2, 9);
  res.setHeader('X-Request-ID', req.requestId);
  next();
};

// Rate Limiting Middleware (Basic)
export const rateLimitMiddleware = (req, res, next) => {
  // Simple rate limiting - in production, use redis-based rate limiting
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxRequests = 100; // per window
  
  if (!req.rateLimit) {
    req.rateLimit = {
      requests: 1,
      resetTime: now + windowMs
    };
  } else if (now > req.rateLimit.resetTime) {
    req.rateLimit = {
      requests: 1,
      resetTime: now + windowMs
    };
  } else {
    req.rateLimit.requests++;
  }

  if (req.rateLimit.requests > maxRequests) {
    return res.status(429).json({
      success: false,
      message: 'Too many requests, please try again later'
    });
  }

  next();
};

