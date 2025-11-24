import jwt from 'jsonwebtoken';
import { config } from '../config/env';

export interface AuthTokenPayload {
  userId: string;
  role: string;
}

export const signToken = (payload: AuthTokenPayload) =>
  jwt.sign(payload, config.jwtSecret, { expiresIn: '12h' });

export const verifyToken = (token: string) =>
  jwt.verify(token, config.jwtSecret) as AuthTokenPayload;

