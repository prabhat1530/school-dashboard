import { randomUUID } from 'crypto';
import { db } from '../db/client';
import { hashPassword, verifyPassword } from '../utils/password';
import { signToken } from '../utils/jwt';

export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT' | 'ACCOUNTANT';

interface CreateUserInput {
  email: string;
  password: string;
  role: UserRole;
  firstName?: string;
  lastName?: string;
  phone?: string;
}

export const createUser = async (input: CreateUserInput) => {
  const { email, password, role, firstName, lastName, phone } = input;
  const found = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (found) {
    throw new Error('Email already registered');
  }

  const id = randomUUID();
  const passwordHash = await hashPassword(password);
  db.prepare(
    `INSERT INTO users (id, email, passwordHash, role, firstName, lastName, phone)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, email, passwordHash, role, firstName, lastName, phone);
  return { id, email, role, firstName, lastName, phone };
};

export const authenticateUser = async (email: string, password: string) => {
  const user = db
    .prepare('SELECT id, email, passwordHash, role, firstName, lastName FROM users WHERE email = ?')
    .get(email) as
    | {
        id: string;
        email: string;
        passwordHash: string;
        role: UserRole;
        firstName?: string;
        lastName?: string;
      }
    | undefined;

  if (!user) {
    throw new Error('Invalid credentials');
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    throw new Error('Invalid credentials');
  }

  const token = signToken({ userId: user.id, role: user.role });
  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
    },
  };
};

export const listUsers = () => db.prepare('SELECT id, email, role, firstName, lastName FROM users').all();

