"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const crypto_1 = require("crypto");
const userService_1 = require("../services/userService");
const auth_1 = require("../middleware/auth");
const schoolService_1 = require("../services/schoolService");
const client_1 = require("../db/client");
const router = (0, express_1.Router)();
router.post('/signup', async (req, res) => {
    try {
        const { email, password, firstName, lastName, role, studentProfile, parentProfile } = req.body;
        if (!email || !password || !role) {
            return res.status(400).json({ message: 'Email, password and role are required' });
        }
        if (!['STUDENT', 'PARENT'].includes(role)) {
            return res.status(403).json({ message: 'Public sign up allowed only for students or parents' });
        }
        const user = await (0, userService_1.createUser)({
            email,
            password,
            role: role,
            firstName,
            lastName,
        });
        if (role === 'STUDENT') {
            const admissionNumber = studentProfile?.admissionNumber ?? `ADM-${Date.now()}`;
            schoolService_1.studentService.create({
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
            const id = (0, crypto_1.randomUUID)();
            client_1.db.prepare('INSERT INTO parents (id, userId, studentId, relation, phone) VALUES (?, ?, ?, ?, ?)').run(id, user.id, parentProfile.studentId, parentProfile.relation, parentProfile.phone);
        }
        return res.status(201).json({ user });
    }
    catch (error) {
        return res.status(400).json({ message: error.message });
    }
});
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }
        const result = await (0, userService_1.authenticateUser)(email, password);
        return res.json(result);
    }
    catch (error) {
        return res.status(401).json({ message: error.message });
    }
});
router.post('/admin/users', auth_1.authGuard, (0, auth_1.allowRoles)('ADMIN'), async (req, res) => {
    try {
        const user = await (0, userService_1.createUser)(req.body);
        return res.status(201).json(user);
    }
    catch (error) {
        return res.status(400).json({ message: error.message });
    }
});
router.get('/admin/users', auth_1.authGuard, (0, auth_1.allowRoles)('ADMIN'), (_req, res) => {
    return res.json((0, userService_1.listUsers)());
});
exports.default = router;
//# sourceMappingURL=authRoutes.js.map