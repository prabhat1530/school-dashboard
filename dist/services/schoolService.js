"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dashboardService = exports.eventsService = exports.resourceService = exports.homeworkService = exports.examService = exports.attendanceService = exports.feeService = exports.studentService = exports.admissionsService = void 0;
const crypto_1 = require("crypto");
const dayjs_1 = __importDefault(require("dayjs"));
const client_1 = require("../db/client");
const run = (sql, ...params) => client_1.db.prepare(sql).run(...params);
const get = (sql, ...params) => client_1.db.prepare(sql).get(...params);
const all = (sql, ...params) => client_1.db.prepare(sql).all(...params);
exports.admissionsService = {
    create: (payload) => {
        const id = (0, crypto_1.randomUUID)();
        run(`INSERT INTO admissions (id, studentName, guardianName, desiredClass, notes)
       VALUES (?, ?, ?, ?, ?)`, id, payload.studentName, payload.guardianName, payload.desiredClass, payload.notes);
        return { id, ...payload, status: 'PENDING' };
    },
    updateStatus: (id, status) => {
        run('UPDATE admissions SET status = ? WHERE id = ?', status, id);
    },
    list: () => all('SELECT * FROM admissions ORDER BY submittedAt DESC'),
};
exports.studentService = {
    create: (payload) => {
        const id = (0, crypto_1.randomUUID)();
        run(`INSERT INTO students (id, userId, admissionNumber, fullName, className, section, guardianName, dateOfBirth, address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, id, payload.userId, payload.admissionNumber, payload.fullName, payload.className, payload.section, payload.guardianName, payload.dateOfBirth, payload.address);
        return { id, ...payload };
    },
    list: () => all('SELECT * FROM students ORDER BY createdAt DESC'),
    byClass: (className, section) => all('SELECT * FROM students WHERE className = ? AND (? IS NULL OR section = ?)', className, section ?? null, section ?? null),
    feeStatus: (studentId) => all('SELECT month, amount, status, dueDate FROM fee_payments WHERE studentId = ? ORDER BY dueDate DESC', studentId),
};
exports.feeService = {
    upsertStructure: (payload) => {
        const existing = get('SELECT id FROM fee_structures WHERE className = ? AND term = ? AND type = ?', payload.className, payload.term, payload.type);
        if (existing) {
            run('UPDATE fee_structures SET amount = ? WHERE id = ?', payload.amount, existing.id);
            return { id: existing.id, ...payload };
        }
        const id = (0, crypto_1.randomUUID)();
        run('INSERT INTO fee_structures (id, className, term, amount, type) VALUES (?, ?, ?, ?, ?)', id, payload.className, payload.term, payload.amount, payload.type);
        return { id, ...payload };
    },
    listStructures: () => all('SELECT * FROM fee_structures'),
    recordPayment: (payload) => {
        const id = (0, crypto_1.randomUUID)();
        run(`INSERT INTO fee_payments (id, studentId, month, amount, dueDate, status, recordedBy)
       VALUES (?, ?, ?, ?, ?, ?, ?)`, id, payload.studentId, payload.month, payload.amount, payload.dueDate, payload.status, payload.recordedBy);
        return { id, ...payload };
    },
    listPayments: (studentId) => {
        if (studentId) {
            return all('SELECT * FROM fee_payments WHERE studentId = ? ORDER BY createdAt DESC', studentId);
        }
        return all('SELECT * FROM fee_payments ORDER BY createdAt DESC');
    },
};
exports.attendanceService = {
    record: (payload) => {
        const id = (0, crypto_1.randomUUID)();
        run('INSERT INTO attendance_records (id, studentId, date, status, recordedBy) VALUES (?, ?, ?, ?, ?)', id, payload.studentId, payload.date, payload.status, payload.recordedBy);
        return { id, ...payload };
    },
    list: (studentId) => {
        if (studentId) {
            return all('SELECT * FROM attendance_records WHERE studentId = ? ORDER BY date DESC', studentId);
        }
        return all('SELECT * FROM attendance_records ORDER BY date DESC');
    },
};
exports.examService = {
    createExam: (payload) => {
        const id = (0, crypto_1.randomUUID)();
        run('INSERT INTO exams (id, name, className, term, scheduledOn) VALUES (?, ?, ?, ?, ?)', id, payload.name, payload.className, payload.term, payload.scheduledOn);
        return { id, ...payload };
    },
    recordResult: (payload) => {
        const id = (0, crypto_1.randomUUID)();
        run(`INSERT INTO exam_results (id, examId, studentId, subject, marksObtained, maxMarks, grade)
       VALUES (?, ?, ?, ?, ?, ?, ?)`, id, payload.examId, payload.studentId, payload.subject, payload.marksObtained, payload.maxMarks, payload.grade);
        return { id, ...payload };
    },
    resultsForStudent: (studentId) => all(`SELECT er.*, e.name as examName, e.term
       FROM exam_results er
       JOIN exams e ON e.id = er.examId
       WHERE er.studentId = ?
       ORDER BY e.scheduledOn DESC`, studentId),
};
exports.homeworkService = {
    create: (payload) => {
        const id = (0, crypto_1.randomUUID)();
        run(`INSERT INTO homework (id, className, section, subject, description, dueDate, assignedBy, resources)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, id, payload.className, payload.section, payload.subject, payload.description, payload.dueDate, payload.assignedBy, payload.resources);
        return { id, ...payload };
    },
    list: (className, section) => {
        if (className) {
            return all(`SELECT * FROM homework WHERE className = ? AND (? IS NULL OR section = ?)
         ORDER BY dueDate DESC`, className, section ?? null, section ?? null);
        }
        return all('SELECT * FROM homework ORDER BY dueDate DESC');
    },
};
exports.resourceService = {
    addLibraryItem: (payload) => {
        const id = (0, crypto_1.randomUUID)();
        run(`INSERT INTO library_items (id, title, author, category, isbn, quantity)
       VALUES (?, ?, ?, ?, ?, ?)`, id, payload.title, payload.author, payload.category, payload.isbn, payload.quantity ?? 1);
        return { id, ...payload };
    },
    listLibrary: () => all('SELECT * FROM library_items'),
    addTransportRoute: (payload) => {
        const id = (0, crypto_1.randomUUID)();
        run('INSERT INTO transport_routes (id, name, driverName, contact, stops) VALUES (?, ?, ?, ?, ?)', id, payload.name, payload.driverName, payload.contact, JSON.stringify(payload.stops ?? []));
        return { id, ...payload };
    },
    listRoutes: () => all('SELECT * FROM transport_routes').map((route) => ({
        ...route,
        stops: route.stops ? JSON.parse(route.stops) : [],
    })),
    addHostelRoom: (payload) => {
        const id = (0, crypto_1.randomUUID)();
        run('INSERT INTO hostel_rooms (id, name, capacity, wardenName) VALUES (?, ?, ?, ?)', id, payload.name, payload.capacity, payload.wardenName);
        return { id, ...payload };
    },
    listHostelRooms: () => all('SELECT * FROM hostel_rooms'),
};
exports.eventsService = {
    create: (payload) => {
        const id = (0, crypto_1.randomUUID)();
        run(`INSERT INTO events (id, title, description, eventDate, mediaUrl, mediaType, createdBy)
       VALUES (?, ?, ?, ?, ?, ?, ?)`, id, payload.title, payload.description, payload.eventDate, payload.mediaUrl, payload.mediaType, payload.createdBy);
        return { id, ...payload };
    },
    list: () => all('SELECT * FROM events ORDER BY eventDate DESC'),
};
exports.dashboardService = {
    summary: () => {
        const totalStudents = get('SELECT COUNT(*) as count FROM students')?.count ?? 0;
        const totalTeachers = get('SELECT COUNT(*) as count FROM teachers')?.count ?? 0;
        const pendingAdmissions = get('SELECT COUNT(*) as count FROM admissions WHERE status = ?', 'PENDING')
            ?.count ?? 0;
        const collectionsThisMonth = get(`SELECT SUM(amount) as sum FROM fee_payments
         WHERE status = 'PAID' AND strftime('%Y-%m', createdAt) = ?`, (0, dayjs_1.default)().format('YYYY-MM'))?.sum ?? 0;
        return {
            totals: { totalStudents, totalTeachers, pendingAdmissions, collectionsThisMonth },
            latestEvents: exports.eventsService.list().slice(0, 3),
            feeAlerts: exports.feeService.listPayments().filter((p) => p.status === 'PENDING').slice(0, 5),
        };
    },
    forStudent: (studentId) => ({
        fees: exports.studentService.feeStatus(studentId),
        results: exports.examService.resultsForStudent(studentId),
        homework: exports.homeworkService.list(),
        attendance: exports.attendanceService.list(studentId),
    }),
};
//# sourceMappingURL=schoolService.js.map