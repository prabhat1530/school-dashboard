import { Router } from 'express';
import {
  admissionsService,
  attendanceService,
  dashboardService,
  eventsService,
  examService,
  feeService,
  homeworkService,
  resourceService,
  studentService,
} from '../services/schoolService';
import { authGuard, allowRoles, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

router.use(authGuard);

router.post('/admissions', allowRoles('ADMIN'), (req, res) => {
  const admission = admissionsService.create(req.body);
  res.status(201).json(admission);
});

router.get('/admissions', allowRoles('ADMIN'), (_req, res) => {
  res.json(admissionsService.list());
});

router.patch('/admissions/:id/status', allowRoles('ADMIN'), (req, res) => {
  const { id } = req.params as { id: string };
  admissionsService.updateStatus(id, req.body.status);
  res.json({ message: 'Admission updated' });
});

router.post('/students', allowRoles('ADMIN'), (req, res) => {
  const student = studentService.create(req.body);
  res.status(201).json(student);
});

router.get('/students', allowRoles('ADMIN', 'TEACHER', 'ACCOUNTANT'), (_req, res) => {
  res.json(studentService.list());
});

router.get('/classes/:className/students', allowRoles('ADMIN', 'TEACHER'), (req, res) => {
  const { className } = req.params as { className: string };
  res.json(studentService.byClass(className, req.query.section?.toString() ?? undefined));
});

router.post('/fees/structure', allowRoles('ADMIN', 'ACCOUNTANT'), (req, res) => {
  res.status(201).json(feeService.upsertStructure(req.body));
});

router.get('/fees/structure', allowRoles('ADMIN', 'ACCOUNTANT', 'TEACHER'), (_req, res) => {
  res.json(feeService.listStructures());
});

router.post('/fees/payments', allowRoles('ADMIN', 'ACCOUNTANT'), (req: AuthenticatedRequest, res) => {
  const payload = { ...req.body, recordedBy: req.user!.userId };
  res.status(201).json(feeService.recordPayment(payload));
});

router.get('/fees/payments', allowRoles('ADMIN', 'ACCOUNTANT', 'PARENT'), (req, res) => {
  const studentId = req.query.studentId?.toString();
  res.json(feeService.listPayments(studentId));
});

router.post('/attendance', allowRoles('TEACHER'), (req: AuthenticatedRequest, res) => {
  const payload = { ...req.body, recordedBy: req.user!.userId };
  res.status(201).json(attendanceService.record(payload));
});

router.get('/attendance', allowRoles('ADMIN', 'TEACHER'), (req, res) => {
  const studentId = req.query.studentId?.toString();
  res.json(attendanceService.list(studentId));
});

router.post('/exams', allowRoles('ADMIN', 'TEACHER'), (req, res) => {
  res.status(201).json(examService.createExam(req.body));
});

router.post('/exams/:examId/results', allowRoles('ADMIN', 'TEACHER'), (req, res) => {
  res.status(201).json(examService.recordResult({ ...req.body, examId: req.params.examId }));
});

router.get('/students/:studentId/results', allowRoles('ADMIN', 'TEACHER', 'STUDENT', 'PARENT'), (req, res) => {
  const { studentId } = req.params as { studentId: string };
  res.json(examService.resultsForStudent(studentId));
});

router.post('/homework', allowRoles('TEACHER'), (req: AuthenticatedRequest, res) => {
  const payload = { ...req.body, assignedBy: req.user!.userId };
  res.status(201).json(homeworkService.create(payload));
});

router.get('/homework', allowRoles('ADMIN', 'TEACHER', 'STUDENT', 'PARENT'), (req, res) => {
  res.json(homeworkService.list(req.query.className?.toString(), req.query.section?.toString()));
});

router.post('/library', allowRoles('ADMIN', 'TEACHER'), (req, res) => {
  res.status(201).json(resourceService.addLibraryItem(req.body));
});

router.get('/library', allowRoles('ADMIN', 'TEACHER', 'STUDENT'), (_req, res) => {
  res.json(resourceService.listLibrary());
});

router.post('/transport', allowRoles('ADMIN'), (req, res) => {
  res.status(201).json(resourceService.addTransportRoute(req.body));
});

router.get('/transport', allowRoles('ADMIN', 'PARENT'), (_req, res) => {
  res.json(resourceService.listRoutes());
});

router.post('/hostel', allowRoles('ADMIN'), (req, res) => {
  res.status(201).json(resourceService.addHostelRoom(req.body));
});

router.get('/hostel', allowRoles('ADMIN', 'TEACHER'), (_req, res) => {
  res.json(resourceService.listHostelRooms());
});

router.post('/events', allowRoles('ADMIN', 'TEACHER'), (req: AuthenticatedRequest, res) => {
  const payload = { ...req.body, createdBy: req.user!.userId };
  res.status(201).json(eventsService.create(payload));
});

router.get('/events', allowRoles('ADMIN', 'TEACHER', 'STUDENT', 'PARENT'), (_req, res) => {
  res.json(eventsService.list());
});

router.get('/dashboard/admin', allowRoles('ADMIN'), (_req, res) => {
  res.json(dashboardService.summary());
});

router.get('/dashboard/student/:studentId', allowRoles('ADMIN', 'STUDENT', 'PARENT'), (req, res) => {
  const { studentId } = req.params as { studentId: string };
  res.json(dashboardService.forStudent(studentId));
});

export default router;

