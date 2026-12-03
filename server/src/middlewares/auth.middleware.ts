import type { NextFunction, Request, Response } from 'express';
import { verifyTokenAndLoadUser } from '../services/auth.service.js';
import { AppError } from '../utils/AppError.js';

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;

  if (!header) {
    return null;
  }

  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new AppError(401, 'Invalid authorization header');
  }

  return token;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const token = extractToken(req);

    if (!token) {
      throw new AppError(401, 'Authentication required');
    }

    req.user = await verifyTokenAndLoadUser(token);
    next();
  } catch (error) {
    next(error);
  }
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const token = extractToken(req);

    if (!token) {
      next();
      return;
    }

    req.user = await verifyTokenAndLoadUser(token);
    next();
  } catch (error) {
    next(error);
  }
}
