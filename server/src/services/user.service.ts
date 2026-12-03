import type { Types } from 'mongoose';
import { UserModel } from '../models/user.model.js';
import { AppError } from '../utils/AppError.js';
import { toUserDto, type UserDto } from '../utils/mappers.js';

export type UpdateProfileInput = {
  name: string;
};

export async function updateUserProfile(
  userId: Types.ObjectId | string,
  { name }: UpdateProfileInput,
): Promise<UserDto> {
  const user = await UserModel.findByIdAndUpdate(
    userId,
    { name, updatedAt: new Date() },
    { returnDocument: 'after', runValidators: true },
  );

  if (!user) {
    throw new AppError(404, 'User not found');
  }

  return toUserDto(user);
}
