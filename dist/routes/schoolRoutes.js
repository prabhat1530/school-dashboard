"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const schoolService_1 = require("../services/schoolService");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authGuard);
router.post('/admissions', (0, auth_1.allowRoles)('ADMIN'), (req, res) => {
    const admission = schoolService_1.admissionsService.create(req.body);
    res.status(201).json(admission);
});
router.get('/admissions', (0, auth_1.allowRoles)('ADMIN'), (_req, res) => {
    res.json(schoolService_1.admissionsService.list());
});
router.patch('/admissions/:id/status', (0, auth_1.allowRoles)('ADMIN'), (req, res) => {
    const { id } = req.params;
    schoolService_1.admissionsService.updateStatus(id, req.body.status);
    res.json({ message: 'Admission updated' });
});
router.post('/students', (0, auth_1.allowRoles)('ADMIN'), (req, res) => {
    const student = schoolService_1.studentService.create(req.body);
    res.status(201).json(student);
});
router.get('/students', (0, auth_1.allowRoles)('ADMIN', 'TEACHER', 'ACCOUNTANT'), (_req, res) => {
    res.json(schoolService_1.studentService.list());
});
router.get('/classes/:className/students', (0, auth_1.allowRoles)('ADMIN', 'TEACHER'), (req, res) => {
    const { className } = req.params;
    res.json(schoolService_1.studentService.byClass(className, req.query.section?.toString() ?? undefined));
});
router.post('/fees/structure', (0, auth_1.allowRoles)('ADMIN', 'ACCOUNTANT'), (req, res) => {
    res.status(201).json(schoolService_1.feeService.upsertStructure(req.body));
});
router.get('/fees/structure', (0, auth_1.allowRoles)('ADMIN', 'ACCOUNTANT', 'TEACHER'), (_req, res) => {
    res.json(schoolService_1.feeService.listStructures());
});
router.post('/fees/payments', (0, auth_1.allowRoles)('ADMIN', 'ACCOUNTANT'), (req, res) => {
    const payload = { ...req.body, recordedBy: req.user.userId };
    res.status(201).json(schoolService_1.feeService.recordPayment(payload));
});
router.get('/fees/payments', (0, auth_1.allowRoles)('ADMIN', 'ACCOUNTANT', 'PARENT'), (req, res) => {
    const studentId = req.query.studentId?.toString();
    res.json(schoolService_1.feeService.listPayments(studentId));
});
router.post('/attendance', (0, auth_1.allowRoles)('TEACHER'), (req, res) => {
    const payload = { ...req.body, recordedBy: req.user.userId };
    res.status(201).json(schoolService_1.attendanceService.record(payload));
});
router.get('/attendance', (0, auth_1.allowRoles)('ADMIN', 'TEACHER'), (req, res) => {
    const studentId = req.query.studentId?.toString();
    res.json(schoolService_1.attendanceService.list(studentId));
});
router.post('/exams', (0, auth_1.allowRoles)('ADMIN', 'TEACHER'), (req, res) => {
    res.status(201).json(schoolService_1.examService.createExam(req.body));
});
router.post('/exams/:examId/results', (0, auth_1.allowRoles)('ADMIN', 'TEACHER'), (req, res) => {
    res.status(201).json(schoolService_1.examService.recordResult({ ...req.body, examId: req.params.examId }));
});
router.get('/students/:studentId/results', (0, auth_1.allowRoles)('ADMIN', 'TEACHER', 'STUDENT', 'PARENT'), (req, res) => {
    const { studentId } = req.params;
    res.json(schoolService_1.examService.resultsForStudent(studentId));
});
router.post('/homework', (0, auth_1.allowRoles)('TEACHER'), (req, res) => {
    const payload = { ...req.body, assignedBy: req.user.userId };
    res.status(201).json(schoolService_1.homeworkService.create(payload));
});
router.get('/homework', (0, auth_1.allowRoles)('ADMIN', 'TEACHER', 'STUDENT', 'PARENT'), (req, res) => {
    res.json(schoolService_1.homeworkService.list(req.query.className?.toString(), req.query.section?.toString()));
});
router.post('/library', (0, auth_1.allowRoles)('ADMIN', 'TEACHER'), (req, res) => {
    res.status(201).json(schoolService_1.resourceService.addLibraryItem(req.body));
});
router.get('/library', (0, auth_1.allowRoles)('ADMIN', 'TEACHER', 'STUDENT'), (_req, res) => {
    res.json(schoolService_1.resourceService.listLibrary());
});
router.post('/transport', (0, auth_1.allowRoles)('ADMIN'), (req, res) => {
    res.status(201).json(schoolService_1.resourceService.addTransportRoute(req.body));
});
router.get('/transport', (0, auth_1.allowRoles)('ADMIN', 'PARENT'), (_req, res) => {
    res.json(schoolService_1.resourceService.listRoutes());
});
router.post('/hostel', (0, auth_1.allowRoles)('ADMIN'), (req, res) => {
    res.status(201).json(schoolService_1.resourceService.addHostelRoom(req.body));
});
router.get('/hostel', (0, auth_1.allowRoles)('ADMIN', 'TEACHER'), (_req, res) => {
    res.json(schoolService_1.resourceService.listHostelRooms());
});
router.post('/events', (0, auth_1.allowRoles)('ADMIN', 'TEACHER'), (req, res) => {
    const payload = { ...req.body, createdBy: req.user.userId };
    res.status(201).json(schoolService_1.eventsService.create(payload));
});
router.get('/events', (0, auth_1.allowRoles)('ADMIN', 'TEACHER', 'STUDENT', 'PARENT'), (_req, res) => {
    res.json(schoolService_1.eventsService.list());
});
router.get('/dashboard/admin', (0, auth_1.allowRoles)('ADMIN'), (_req, res) => {
    res.json(schoolService_1.dashboardService.summary());
});
router.get('/dashboard/student/:studentId', (0, auth_1.allowRoles)('ADMIN', 'STUDENT', 'PARENT'), (req, res) => {
    const { studentId } = req.params;
    res.json(schoolService_1.dashboardService.forStudent(studentId));
});
exports.default = router;
//# sourceMappingURL=schoolRoutes.js.map