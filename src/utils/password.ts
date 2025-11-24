import bcrypt from 'bcryptjs';
import { config } from '../config/env';

export const hashPassword = (plain: string) => bcrypt.hash(plain, config.bcryptSaltRounds);

export const verifyPassword = (plain: string, hash: string) => bcrypt.compare(plain, hash);

