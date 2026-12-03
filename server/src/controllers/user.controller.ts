import type { Request, Response } from 'express';
import { updateUserProfile, type UpdateProfileInput } from '../services/user.service.js';

export async function updateMe(req: Request, res: Response): Promise<void> {
  const user = await updateUserProfile(req.user!._id, req.body as UpdateProfileInput);
  res.json({ user });
}
