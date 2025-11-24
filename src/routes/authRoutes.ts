import { Router } from 'express';
import { randomUUID } from 'crypto';
import { authenticateUser, createUser, listUsers, UserRole } from '../services/userService';
import { authGuard, allowRoles } from '../middleware/auth';
import { studentService } from '../services/schoolService';
import { db } from '../db/client';

const router = Router();

router.post('/signup', async (req, res) => {
  try {
    const { email, password, firstName, lastName, role, studentProfile, parentProfile } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ message: 'Email, password and role are required' });
    }

    if (!['STUDENT', 'PARENT'].includes(role)) {
      return res.status(403).json({ message: 'Public sign up allowed only for students or parents' });
    }

    const user = await createUser({
      email,
      password,
      role: role as UserRole,
      firstName,
      lastName,
    });

    if (role === 'STUDENT') {
      const admissionNumber = studentProfile?.admissionNumber ?? `ADM-${Date.now()}`;
      studentService.create({
        userId: user.id,
        admissionNumber,
        fullName: `${firstName ?? ''} ${lastName ?? ''}`.trim(),
        className: studentProfile?.className,
        section: studentProfile?.section,
        guardianName: studentProfile?.guardianName,
        dateOfBirth: studentProfile?.dateOfBirth,
        address: studentProfile?.address,
      });
    }

    if (role === 'PARENT' && !parentProfile?.studentId) {
      return res.status(400).json({ message: 'Parent profile must include studentId' });
    }

    if (role === 'PARENT') {
      const id = randomUUID();
      db.prepare('INSERT INTO parents (id, userId, studentId, relation, phone) VALUES (?, ?, ?, ?, ?)').run(
        id,
        user.id,
        parentProfile.studentId,
        parentProfile.relation,
        parentProfile.phone,
      );
    }

    return res.status(201).json({ user });
  } catch (error) {
    return res.status(400).json({ message: (error as Error).message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const result = await authenticateUser(email, password);
    return res.json(result);
  } catch (error) {
    return res.status(401).json({ message: (error as Error).message });
  }
});

router.post('/admin/users', authGuard, allowRoles('ADMIN'), async (req, res) => {
  try {
    const user = await createUser(req.body);
    return res.status(201).json(user);
  } catch (error) {
    return res.status(400).json({ message: (error as Error).message });
  }
});

router.get('/admin/users', authGuard, allowRoles('ADMIN'), (_req, res) => {
  return res.json(listUsers());
});

export default router;

