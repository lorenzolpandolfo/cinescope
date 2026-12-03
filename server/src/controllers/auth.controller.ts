import type { Request, Response } from 'express';
import {
  getCurrentUser,
  loginUser,
  registerUser,
  type LoginInput,
  type RegisterInput,
} from '../services/auth.service.js';

export async function register(req: Request, res: Response): Promise<void> {
  const result = await registerUser(req.body as RegisterInput);
  res.status(201).json(result);
}

export async function login(req: Request, res: Response): Promise<void> {
  const result = await loginUser(req.body as LoginInput);
  res.json(result);
}

export async function getMe(req: Request, res: Response): Promise<void> {
  const user = getCurrentUser(req.user!);
  res.json({ user });
}
