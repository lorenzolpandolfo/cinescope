import bcrypt from 'bcrypt';
import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import { UserModel, type UserDocument } from '../models/user.model.js';
import { AppError } from '../utils/AppError.js';
import { isDuplicateKeyError } from '../utils/duplicateKey.js';
import { toUserDto, type UserDto } from '../utils/mappers.js';

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type AuthResult = {
  token: string;
  user: UserDto;
};

function createToken(userId: string): string {
  return jwt.sign({}, env.jwtSecret, {
    subject: userId,
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });
}

export async function registerUser({ name, email, password }: RegisterInput): Promise<AuthResult> {
  const existingUser = await UserModel.exists({ email });

  if (existingUser) {
    throw new AppError(409, 'Email already registered');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await UserModel.create({ name, email, password: passwordHash });
    return { token: createToken(user._id.toString()), user: toUserDto(user) };
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError(409, 'Email already registered');
    }

    throw error;
  }
}

export async function loginUser({ email, password }: LoginInput): Promise<AuthResult> {
  const user = await UserModel.findOne({ email }).select('+password');

  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }

  const passwordMatches = await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    throw new AppError(401, 'Invalid email or password');
  }

  return { token: createToken(user._id.toString()), user: toUserDto(user) };
}

export function getCurrentUser(user: UserDocument): UserDto {
  return toUserDto(user);
}

export async function verifyTokenAndLoadUser(token: string): Promise<UserDocument> {
  let payload: JwtPayload;

  try {
    const decoded = jwt.verify(token, env.jwtSecret);

    if (typeof decoded === 'string') {
      throw new Error('Invalid token payload');
    }

    payload = decoded;
  } catch {
    throw new AppError(401, 'Invalid or expired token');
  }

  if (!payload.sub) {
    throw new AppError(401, 'Invalid or expired token');
  }

  const user = await UserModel.findById(payload.sub);

  if (!user) {
    throw new AppError(401, 'Invalid or expired token');
  }

  return user;
}
